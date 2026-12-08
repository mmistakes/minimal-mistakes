---
layout: single
title: "SemaphoreSlim for Beginners: Limiting How Much Runs at Once in C#"
excerpt: "A from-zero introduction to SemaphoreSlim in C#: what problem it solves, the one pattern you need to memorize, and the mistakes that make programs hang."
date: 2026-12-08
show_date: true
toc: true
toc_label: "SemaphoreSlim for Beginners"
classes: wide
tags:
  - C#
  - .NET
  - .NET 10
  - Concurrency
  - Async
  - SemaphoreSlim
---

`SemaphoreSlim` is a **counter that controls how many pieces of code can run at the same time**. That's all it is. You tell it "allow 3", and the 4th caller waits until one of the first three is finished.

This post starts from zero. The only thing you need to know already is basic `async`/`await`. If that's shaky, read my [async/await deep dive]({% post_url 2026-03-11-csharp-async-await-deep-dive %}) first.

Every output block in this post is copied from a real run on .NET 10.
{: .notice--info}

---

## 1. The Problem: Too Much at Once

Say you need to download 10 files. The obvious async code starts all of them together:

```csharp
async Task DownloadAsync(int id)
{
    await Task.Delay(500); // pretend this is a real download
}

var tasks = Enumerable.Range(1, 10).Select(DownloadAsync);
await Task.WhenAll(tasks);
```

I added a small counter to measure how many downloads were in progress at the same moment:

```text
Peak downloads at the same time: 10, took 0.5s
```

All 10 ran together. With 10 files that's fine. With 10,000 it is not:

- The server you're calling rejects you with `429 Too Many Requests`.
- Your database runs out of connections.
- Your own machine runs out of memory or sockets.

You don't want to go back to one-at-a-time either, because that's slow. You want the middle: **"run several, but never more than N."** That is exactly the job of `SemaphoreSlim`.

---

## 2. The Mental Model: A Parking Lot

Picture a parking lot with 3 spaces and a sign at the entrance showing how many are free.

```text
   waiting cars            PARKING LOT (3 spaces)
  ---------------        +-----------------------+
   [6] [5] [4]   --->    |  [1]    [2]    [3]    |   --->  exit
  ---------------        +-----------------------+
                           sign: "0 spaces free"
```

- A car arrives. If the sign shows more than 0, it drives in and the number goes **down by 1**.
- If the sign shows 0, the car **waits at the entrance**.
- When a car leaves, the number goes **up by 1**, and one waiting car may enter.

Now map that to the code:

| Parking lot | `SemaphoreSlim` |
|---|---|
| Number of spaces | The number you pass to the constructor: `new SemaphoreSlim(3, 3)` |
| The sign showing free spaces | `CurrentCount` |
| A car driving in (or waiting) | `await gate.WaitAsync()` |
| A car leaving | `gate.Release()` |

The whole class is those four things. There is no magic: `SemaphoreSlim` is an integer plus a waiting line.

---

## 3. The One Pattern to Memorize

Every correct use of `SemaphoreSlim` looks like this:

```csharp
var gate = new SemaphoreSlim(3, 3);   // 3 free now, 3 maximum

await gate.WaitAsync();   // 1. take a space (wait if none are free)
try
{
    // 2. do the work
}
finally
{
    gate.Release();       // 3. ALWAYS give the space back
}
```

Three rules hide in that small block:

1. **`WaitAsync()` goes before the `try`**, not inside it. Section 6 explains why.
2. **`Release()` goes in `finally`.** If the work throws an exception, the space still has to be given back. Otherwise it's lost forever.
3. **One `WaitAsync()` is paired with exactly one `Release()`.** Not zero, not two.

### What do the two constructor numbers mean?

```csharp
new SemaphoreSlim(initialCount: 3, maxCount: 3);
```

- `initialCount` is how many spaces are free **right now**.
- `maxCount` is the most the counter is ever allowed to reach.

As a beginner, **pass the same number for both**. The single-argument version `new SemaphoreSlim(3)` works, but it has no upper limit, which hides bugs (see section 6).

---

## 4. First Real Example: 3 Downloads at a Time

Here is the download example again, now with a gate of 3 and 6 files that take 1 second each:

```csharp
using System.Diagnostics;

var gate = new SemaphoreSlim(3, 3);
var clock = Stopwatch.StartNew();

async Task DownloadAsync(int id)
{
    await gate.WaitAsync();
    try
    {
        Console.WriteLine($"[{clock.Elapsed.TotalSeconds:0.0}s] file {id} started");
        await Task.Delay(1000); // pretend this is a real download
        Console.WriteLine($"[{clock.Elapsed.TotalSeconds:0.0}s] file {id} finished");
    }
    finally
    {
        gate.Release();
    }
}

await Task.WhenAll(Enumerable.Range(1, 6).Select(DownloadAsync));
Console.WriteLine($"All done in {clock.Elapsed.TotalSeconds:0.0}s");
```

Output:

```text
[0.0s] file 1 started
[0.0s] file 2 started
[0.0s] file 3 started
[1.0s] file 3 finished
[1.0s] file 2 finished
[1.0s] file 1 finished
[1.0s] file 5 started
[1.0s] file 4 started
[1.0s] file 6 started
[2.0s] file 6 finished
[2.0s] file 4 finished
[2.0s] file 5 finished
All done in 2.0s
```

Read it slowly, because this output is the whole concept:

- At `0.0s`, all 6 tasks were created, but only **3 got in**. Files 4, 5, 6 are parked at `WaitAsync()`.
- At `1.0s`, the first three finish and call `Release()`. Each release lets one waiting task in.
- Total time is **2 seconds**: 6 files, 3 at a time, 1 second each. Without the gate it would be 1 second; one-at-a-time would be 6.

Two things to notice:

- **Order is not guaranteed.** File 5 started before file 4. A semaphore promises "at most 3", it does not promise "first come, first served".
- **Waiting is free.** A task parked at `await gate.WaitAsync()` does not hold a thread. It's simply paused until a space opens.

To try it yourself: `dotnet new console -n SemaphoreDemo`, paste the code into `Program.cs`, and `dotnet run`.

---

## 5. Second Use: A Lock That Works with `await`

Set the count to **1** and the semaphore becomes a lock: only one caller at a time.

Why would you need that when C# already has `lock`? Because `lock` and `await` don't mix. This doesn't compile:

```csharp
lock (_sync)
{
    await SaveAsync(); // error CS1996: Cannot await in the body of a lock statement
}
```

So when the code you need to protect contains an `await`, `SemaphoreSlim(1, 1)` is the standard answer.

### Seeing the bug it prevents

This "deposit" reads the balance, awaits something, then writes the balance back:

```csharp
int balance = 0;

async Task DepositAsync()
{
    int current = balance;   // read
    await Task.Delay(1);     // pretend: a database call
    balance = current + 1;   // write
}

await Task.WhenAll(Enumerable.Range(1, 100).Select(_ => DepositAsync()));
Console.WriteLine($"Without a lock: balance = {balance}");
```

100 deposits of 1 should give 100. The actual result:

```text
Without a lock: balance = 1
```

All 100 tasks read `0` before any of them wrote. Then each one wrote `0 + 1`. This is a **race condition**: the result depends on timing.

The fix is to let only one deposit run the read-await-write steps at a time:

```csharp
var mutex = new SemaphoreSlim(1, 1);

async Task SafeDepositAsync()
{
    await mutex.WaitAsync();
    try
    {
        int current = balance;
        await Task.Delay(1);
        balance = current + 1;
    }
    finally
    {
        mutex.Release();
    }
}
```

```text
With SemaphoreSlim(1, 1): balance = 100
```

Same pattern as section 3. Only the number changed.

---

## 6. Mistakes That Bite Beginners

### Mistake 1: Forgetting `Release()`

If a space is never given back, the next caller waits **forever**. No exception, no error message. The program just stops making progress.

```csharp
var gate = new SemaphoreSlim(1, 1);

await gate.WaitAsync();   // took the only space, never released it

bool gotIn = await gate.WaitAsync(TimeSpan.FromSeconds(2));
Console.WriteLine($"Second caller got in: {gotIn}");
```

```text
Second caller got in: False
```

I used a 2-second timeout here so the demo ends. With a plain `WaitAsync()` it would hang. This is why `Release()` always lives in `finally`.

### Mistake 2: Putting `WaitAsync()` inside the `try`

```csharp
// Wrong
try
{
    await gate.WaitAsync(cancellationToken);
    // work
}
finally
{
    gate.Release();
}
```

If `WaitAsync` throws (for example, because it was cancelled), you never got a space, but `finally` still runs and gives one back. Now the semaphore has one more space than it should. Keep `WaitAsync()` on the line **above** `try`.

### Mistake 3: Leaving out `maxCount`

Releasing more times than you waited is always a bug. Whether you find out depends on the constructor you used:

```csharp
var noMax = new SemaphoreSlim(3);
noMax.Release();                       // extra release
Console.WriteLine($"No max: CurrentCount = {noMax.CurrentCount}");

var withMax = new SemaphoreSlim(3, 3);
withMax.Release();                     // extra release
```

```text
No max: CurrentCount = 4
With max: SemaphoreFullException: Adding the specified count to the semaphore would cause it to exceed its maximum count.
```

Without `maxCount`, your "limit of 3" silently became a limit of 4. With `maxCount`, you get an exception pointing at the bug. Always pass both numbers.

### Mistake 4: Using `Wait()` in async code

`SemaphoreSlim` has two ways to take a space:

| Method | What it does while waiting |
|---|---|
| `Wait()` | **Blocks the thread.** The thread sits there doing nothing. |
| `await WaitAsync()` | **Frees the thread** to do other work until a space opens. |

In `async` methods, always use `await WaitAsync()`. Blocking threads in async code leads to slow apps and, in some app types, deadlocks.

### Mistake 5: Waiting twice in the same call chain

`lock` lets the same thread enter twice. `SemaphoreSlim` does not. It has no idea *who* took the space.

```csharp
async Task OuterAsync()
{
    await mutex.WaitAsync();
    try { await InnerAsync(); }
    finally { mutex.Release(); }
}

async Task InnerAsync()
{
    await mutex.WaitAsync();   // waits forever: Outer holds the only space
    try { /* ... */ }
    finally { mutex.Release(); }
}
```

`OuterAsync` waits for `InnerAsync`, and `InnerAsync` waits for a space that `OuterAsync` is holding. That's a deadlock. If you see this shape, move the shared work into a private method that doesn't take the lock.

### Mistake 6: Creating a new semaphore per call

```csharp
async Task DownloadAsync(int id)
{
    var gate = new SemaphoreSlim(3, 3);   // Wrong: every call gets its own gate
    await gate.WaitAsync();
    // ...
}
```

Every caller has a private parking lot with 3 free spaces, so nobody ever waits. The semaphore must be **shared** by everyone it is supposed to limit, typically a `private readonly` field (or `static readonly` if the limit is app-wide).

---

## 7. Two Useful Extras

Once the basic pattern is comfortable, `WaitAsync` has overloads that let a caller **give up** instead of waiting forever.

**Timeout.** Returns `true` if you got a space, `false` if time ran out:

```csharp
if (await gate.WaitAsync(TimeSpan.FromSeconds(2)))
{
    try { /* work */ }
    finally { gate.Release(); }
}
else
{
    Console.WriteLine("Too busy, try again later.");
}
```

Notice that `Release()` is only called in the branch where the wait succeeded.

**Cancellation.** Throws `OperationCanceledException` if the token is cancelled while waiting:

```csharp
using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(1));

try
{
    await gate.WaitAsync(cts.Token);
}
catch (OperationCanceledException)
{
    Console.WriteLine("Gave up waiting: cancelled");
}
```

In ASP.NET Core, pass the request's `CancellationToken` so that a user who closes the browser doesn't leave a task waiting in line.

---

## 8. When *Not* to Use SemaphoreSlim

| You want to... | Use this instead |
|---|---|
| Protect a few lines with **no `await`** inside | `lock`. It's simpler and faster. |
| Process a whole collection, N items at a time | `Parallel.ForEachAsync` with `MaxDegreeOfParallelism`. Same result, no manual wait/release. |
| Limit to "100 requests **per minute**" | A rate limiter (`System.Threading.RateLimiting`). A semaphore limits how many run *at once*, not how many *per unit of time*. |
| Limit across several processes or servers | `SemaphoreSlim` only works inside one process. You need something shared, such as a distributed lock. |

For example, the download demo from section 4 can be written without a semaphore at all:

```csharp
await Parallel.ForEachAsync(
    Enumerable.Range(1, 6),
    new ParallelOptions { MaxDegreeOfParallelism = 3 },
    async (id, cancellationToken) =>
    {
        await Task.Delay(1000, cancellationToken);
    });
```

Reach for `SemaphoreSlim` when the limit has to be shared across calls that arrive at different times, like a service class that many requests go through, or when you need an async lock.

**What about `Semaphore` (without the "Slim")?** It's the older, heavier version built on an operating-system object. It can be shared between processes, but it has no `WaitAsync`. For code inside one application, `SemaphoreSlim` is the one you want.

---

## 9. Cheat Sheet

```csharp
// Shared by everyone it should limit
private readonly SemaphoreSlim _gate = new SemaphoreSlim(3, 3);

public async Task DoWorkAsync(CancellationToken ct = default)
{
    await _gate.WaitAsync(ct);     // before try
    try
    {
        // at most 3 callers are in here at once
    }
    finally
    {
        _gate.Release();           // always, exactly once
    }
}
```

- `SemaphoreSlim(N, N)` lets at most **N** callers in at once.
- `SemaphoreSlim(1, 1)` is a **lock you can `await` inside**.
- `WaitAsync()` takes a space; `Release()` gives it back; `CurrentCount` shows free spaces.
- `WaitAsync()` above `try`, `Release()` in `finally`.
- Always pass `maxCount`, so an extra `Release()` throws instead of quietly raising your limit.
- Never `Wait()` in async code, never wait twice in the same call chain, never create the semaphore per call.

---

## 10. Where to Go Next

- [Mastering SemaphoreSlim for Async Concurrency in C# .NET 10]({% post_url 2026-06-03-mastering-semaphoreslim-async-concurrency-csharp-dotnet-10 %}): my earlier post with a longer API-throttling example.
- [Advanced Asynchronous Programming: Beyond Task and Await]({% post_url 2026-06-08-advanced-async-programming-dotnet %})
- [SemaphoreSlim class (Microsoft Learn)](https://learn.microsoft.com/en-us/dotnet/api/system.threading.semaphoreslim)
- [Semaphore and SemaphoreSlim (Microsoft Learn)](https://learn.microsoft.com/en-us/dotnet/standard/threading/semaphore-and-semaphoreslim)
- [Parallel.ForEachAsync (Microsoft Learn)](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.parallel.foreachasync)
