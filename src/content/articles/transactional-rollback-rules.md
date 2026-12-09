---
title: When @Transactional does not roll back
summary: Checked exceptions, swallowed errors and self-invocation. The rules that decide whether a half-finished transfer is saved.
date: 2026-11-14
category: Spring Boot
difficulty: Intermediate
tags: [spring, transactions, data-integrity]
playground: transactions
hero: rollback-rules
related: [n-plus-one-queries-spring-data-jpa]
---

## What problem are we solving?

A transfer debits one account and credits another. If anything fails in between, both changes must disappear:

```java
@Transactional
public void transfer(long from, long to, BigDecimal amount) {
    accounts.debit(from, amount);
    audit.record(from, to, amount);
    accounts.credit(to, amount);
}
```

`@Transactional` promises all-or-nothing, but only under specific rules. Try **Checked exception** in the figure above: the debit is saved, the credit never happens, and ₹200 disappears.

> **Analogy:** A transaction is a shopping cart, not a series of payments. Nothing is charged until checkout. The trap is that Spring decides "checkout or abandon cart" by looking only at *how the method ended*, not at what you intended.

## Rule 1: only unchecked exceptions roll back by default

Spring rolls back on `RuntimeException` and `Error`. A **checked** exception lets the transaction **commit**, including everything done before it was thrown.

```compare-java
@Transactional
public void transfer(...) throws InsufficientFundsException {
    accounts.debit(from, amount);
    throw new InsufficientFundsException();   // checked → debit is committed
}
=====
@Transactional(rollbackFor = Exception.class)
public void transfer(...) throws InsufficientFundsException {
    accounts.debit(from, amount);
    throw new InsufficientFundsException();   // now rolls back
}
```

## Rule 2: a caught exception is invisible

Spring only sees what leaves the method. Catch and log inside it, and Spring sees a normal return and commits.

> **Common mistake:** Wrapping the risky call in `try { … } catch (Exception e) { log.error(…); }` "to be safe". The debit commits and the credit is lost. Rethrow, or mark the transaction with `setRollbackOnly()` if you must handle the error locally.

## Rule 3: the proxy must be in the call path

`@Transactional` works through a Spring proxy that wraps your bean. A call from one method to another **in the same class** never goes through that proxy, so the inner annotation is ignored:

```java
public void importAll() {
    for (var row : rows) {
        saveRow(row);        // self-invocation: no new transaction
    }
}

@Transactional(propagation = Propagation.REQUIRES_NEW)
public void saveRow(Row row) { ... }
```

Move `saveRow` to a separate bean, and the call goes through the proxy again.

## Rule 4: propagation decides what rolls back together

- `REQUIRED` (the default) joins the existing transaction. If the outer one rolls back, the inner work does too.
- `REQUIRES_NEW` pauses the outer transaction and commits on its own. An audit record written this way survives a later rollback of the transfer.

> **Deep dive: UnexpectedRollbackException**
> When an inner `REQUIRED` method on another bean throws a runtime exception, its proxy marks the *shared* transaction as rollback-only. If the outer method catches that exception and returns normally, Spring still cannot commit. It rolls back and throws `UnexpectedRollbackException` to the caller. Try **Inner bean fails, outer catches** in the lab.

## When to change the defaults

| You want | Do this |
|---|---|
| Business failures to undo everything | Throw unchecked exceptions, or set `rollbackFor` |
| A log row that survives failures | Write it in a `REQUIRES_NEW` method on another bean |
| Read-only queries | `@Transactional(readOnly = true)` |

> **Interview takeaway:** By default Spring rolls back only on unchecked exceptions and errors. Checked exceptions and swallowed exceptions commit. `@Transactional` is applied by a proxy, so self-invocation bypasses it. `REQUIRES_NEW` commits independently of the caller.
