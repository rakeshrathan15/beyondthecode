---
title: The N+1 query problem in Spring Data JPA
summary: One innocent loop can turn one query into hundreds. See why it happens, how to catch it, and four ways to fix it.
date: 2026-11-28
category: JPA & Hibernate
difficulty: Intermediate
tags: [jpa, hibernate, performance, spring-data]
playground: n-plus-one
hero: n-plus-one
related: [transactional-rollback-rules]
featured: true
---

## What problem are we solving?

You load a list of authors and print how many books each one has:

```java
List<Author> authors = authorRepository.findAll();
for (Author author : authors) {
    log.info("{} wrote {} books", author.getName(), author.getBooks().size());
}
```

It reads like one database call. With 100 authors it is **101**: one query for the authors, then one more every time the loop touches `getBooks()`. Move the slider above and watch the lazy lane grow with every author.

> **Analogy:** You ask a librarian for a list of 100 authors. Then, for each name, you walk back to the desk and ask "which books did this one write?" One question would have done the job: "give me every author with their books".

## How it works

`@OneToMany` collections are `LAZY` by default. Hibernate gives each `Author` a placeholder collection that stays empty until something reads it. Reading it inside a loop sends one `SELECT` per iteration:

```sql
select a.id, a.name from author a;               -- 1 query
select b.* from book b where b.author_id = 1;   -- then once per author…
select b.* from book b where b.author_id = 2;
```

Each statement is a network round trip. At 2 ms each, 101 queries spend around 200 ms just travelling, before the database does any work.

> **Common mistake:** Switching to `FetchType.EAGER`. With `findAll()`, Hibernate still loads the authors first and then the books author by author. You keep the N+1 problem and now pay for it on every query that touches `Author`.

## How to catch it early

Turn on SQL logging and statistics in development:

```properties
logging.level.org.hibernate.SQL=debug
spring.jpa.properties.hibernate.generate_statistics=true
```

If the number of statements grows with the number of rows, you have found it. In integration tests, a library such as datasource-proxy can assert the exact count, so a regression fails the build instead of reaching production.

## Four fixes, and what each costs

### 1. JOIN FETCH

```compare-java
// 1 + N queries
List<Author> findAll();
=====
// 1 query: authors and books together
@Query("select a from Author a left join fetch a.books")
List<Author> findAllWithBooks();
```

One round trip. It costs pagination, though: with a `Pageable`, Hibernate must fetch every row and paginate in memory (it logs a warning). Join-fetching two `List` collections at once throws `MultipleBagFetchException`.

### 2. @EntityGraph

The same join, declared on the repository method without writing JPQL:

```java
@EntityGraph(attributePaths = "books")
List<Author> findAll();
```

### 3. Batch fetching

Keep the collection lazy, but load it for many authors at once:

```properties
spring.jpa.properties.hibernate.default_batch_fetch_size=25
```

Hibernate now asks for books of up to 25 authors per query, so it needs `1 + ⌈N / 25⌉` queries: 5 for 100 authors. Pagination keeps working because the author query is untouched.

### 4. DTO projections

If the screen only needs a name and a count, do not load entities at all:

```java
@Query("""
    select new com.example.AuthorSummary(a.name, count(b))
    from Author a left join a.books b
    group by a.name
    """)
List<AuthorSummary> findSummaries();
```

> **Deep dive: Why does JOIN FETCH break pagination?**
> A SQL `limit 10` counts *rows*, not authors. An author with three books produces three joined rows, so limiting rows would cut authors in half. Hibernate avoids returning broken data by loading the whole result and paginating in memory, which is fine for 50 rows and dangerous for 500,000.

## When to use which

| Situation | Reach for |
|---|---|
| Small result, need the full graph | `join fetch` or `@EntityGraph` |
| Paginated parents with child collections | Batch fetching |
| Read-only screen with a few fields | DTO projection |
| One entity by id | Nothing: lazy loading is fine |

> **Interview takeaway:** N+1 means one query for the parents plus one per parent for a lazy association. Detect it by counting statements, not by reading code. Fix it with a fetch join or entity graph for small graphs, batch fetching when you paginate, and DTO projections for read-only views.
