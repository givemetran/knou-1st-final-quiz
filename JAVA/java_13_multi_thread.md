# Java 13강 - 멀티 스레드 프로그래밍

## 1. 프로세스와 스레드

| 구분 | 설명 | 특징 |
|:---|:---|:---|
| **프로세스 (Process)** | 자원을 확보하고 있는 **실행 중인 프로그램** (통상적 실행 단위) | Java 프로그램 실행 시 하나의 프로세스로 만들어짐 |
| **스레드 (Thread)** | 프로세스 내에 존재하는 **소규모 실행 흐름** (경량 프로세스) | 하나의 프로세스 내에서 여러 스레드가 자원을 공유하며 동시 실행 가능 |
| **단일 스레드** | `main()` 메소드만 실행되는 프로그램 | 지금까지의 일반적인 Java 프로그램 |
| **멀티 스레드** | `main` 스레드 외에 자식 스레드를 생성하여 동시 실행 | 각 스레드는 **독립적으로 실행**되며, 실행 순서를 예측할 수 없음 |

---

## 2. Thread 클래스

### 주요 생성자

| 생성자 | 설명 |
|:---|:---|
| `Thread()` | 새로운 스레드 생성. 이름이 자동으로 `Thread-n`으로 지정됨 |
| `Thread(String name)` | 새로운 스레드 생성. 이름을 `name`으로 지정 |
| `Thread(Runnable target)` | 새로운 스레드 생성. 실행 시 `target` 객체의 `run()` 메소드가 실행됨 |
| `Thread(Runnable target, String name)` | 위와 동일하며 이름을 `name`으로 지정 |

### 주요 메소드

| 메소드 | 설명 |
|:---|:---|
| `static Thread currentThread()` | 현재 실행 중인 스레드 객체의 참조값을 리턴 |
| `String getName()` | `this` 스레드의 이름을 리턴 |
| `void setName(String name)` | `this` 스레드의 이름을 `name`으로 변경 |
| `int getPriority()` | `this` 스레드의 우선순위를 리턴 |
| `void setPriority(int newPriority)` | `this` 스레드의 우선순위를 `newPriority`로 변경 (높을수록 CPU 획득 확률 높음) |
| `void start()` | `run()`을 호출하여 `this` 스레드를 실행시킴 |

---

## 3. 스레드의 생성과 실행

실행 코드는 반드시 `run()` 메소드 내에 작성하며, 실행은 반드시 `start()`로 호출해야 한다.

### 방법 1: Thread 클래스 상속

```java
class MyThread extends Thread {
    public void run() {
        for (int i = 0; i < 10; i++)
            System.out.println(getName()); // Thread 메소드 직접 사용 가능
    }
}

// 실행
Thread t1 = new MyThread();
t1.start();
```

### 방법 2: Runnable 인터페이스 구현 ⭐ (권장)

```java
class MyThread implements Runnable {
    public void run() {
        for (int i = 0; i < 10; i++)
            System.out.println(Thread.currentThread().getName()); // currentThread() 필요
    }
}

// 실행: Runnable 객체를 Thread 생성자에 인자로 전달
Thread t1 = new Thread(new MyThread(), "thd0");
t1.start();
```

!!! tip "Runnable을 권장하는 이유"
    Java는 클래스의 **다중 상속을 지원하지 않는다**. `Thread`를 상속받으면 다른 클래스를 상속받을 수 없지만,
    `Runnable` 인터페이스를 구현하면 다른 클래스도 상속받을 수 있어 훨씬 유연하다.

---

## 4. 멀티 스레드의 실행 특성

- 멀티 스레드 프로그램의 **실행 결과는 예측할 수 없음** (실행할 때마다 결과가 달라질 수 있음)
- 각 스레드는 **정해진 순서 없이 독립적으로 실행**됨 (OS 스케줄러에 의해 결정)
- `main` 스레드는 다른 스레드를 시작시키지만, 다른 스레드의 실행과 **무관하게 독립적으로 실행되고 종료**됨

---

## 5. 스레드의 상태 (Life Cycle)

```
객체 생성 → [Startable] --start()--> [Runnable] --CPU 획득--> [Running]
                                          ↑                        |
                                     notify()               sleep()/join()/wait()
                                     interrupt()                   |
                                          |                        ↓
                                          +----- [Not Running] <---+
                                                      |
                                                 run() 종료
                                                      |
                                                    [Dead]
```

| 상태 | 설명 |
|:---|:---|
| **Startable** | 객체가 생성되었으나 `start()`가 호출되기 전의 초기 상태 |
| **Runnable** | `start()`가 호출되어 실행 대기 중인 상태 (CPU 획득 대기) |
| **Running** | CPU를 얻어 `run()` 메소드가 실제 실행 중인 상태 |
| **Not Running** | CPU를 잃고 중단된 상태 (`Blocked`, `Waiting`, `Timed_Waiting`) |
| **Dead** | `run()` 메소드 실행이 완전히 종료된 상태 |

---

## 6. 스레드 제어 메소드

### Thread 클래스 소속

| 메소드 | 설명 |
|:---|:---|
| `static void sleep(long millis)` | 현재 실행 중인 스레드를 지정 시간(ms)만큼 **Not Running** 상태로 전환. `InterruptedException` 발생 가능 |
| `static void yield()` | 현재 스레드가 잠시 실행을 멈추고 **Runnable** 상태로 전환 (다른 스레드에게 CPU 양보). 단, 100% 보장되지는 않음 |
| `void join()` | `this` 스레드가 종료될 때까지 **현재 스레드**가 **Not Running** 상태로 대기. `InterruptedException` 발생 가능 |
| `void join(long millis)` | 최대 `millis` ms 동안만 대기 |
| `void interrupt()` | `sleep`, `wait`, `join` 등으로 대기 중인 스레드를 깨움 → `InterruptedException` 발생 |

### Object 클래스 소속 ⚠️

!!! warning "시험 출제 포인트"
    `wait()`와 `notify()`는 `Thread` 클래스가 아닌 **`Object` 클래스** 소속이다.
    또한 반드시 **`synchronized` 메소드 또는 블록 내부**에서만 호출 가능하다.

| 메소드 | 설명 |
|:---|:---|
| `void wait()` | 현재 실행 중인 스레드 스스로를 **Not Running** 상태로 만듦. 다른 스레드가 `notify()`를 호출할 때까지 대기 |
| `void wait(long millis)` | 지정 시간(ms) 동안 대기 상태 유지. `notify()` 호출 시 조기 복귀 가능 |
| `void notify()` | `wait()`로 대기 중인 스레드 **하나**를 깨움 |

---

## 7. 스레드 동기화 (Synchronization)

### 스레드 간 간섭 (Interference)

여러 스레드가 **하나의 공유 객체(자원)**에 동시 접근하여 데이터를 변경할 때 **데이터 무결성이 깨지는 현상**.

```
Thread-0: 값(0)을 읽음 → 1 증가 → 1을 저장
Thread-1: 값(0)을 읽음 →           1 감소 → -1을 저장
결과: 0이 되어야 하지만 -1이 됨 (간섭 발생)
```

### 동기화의 목적

!!! info "핵심 개념"
    동기화는 '순서대로 실행'하는 것이 아니라, **한 번에 하나의 스레드만 공유 자원에 접근(상호 배제, Mutual Exclusion)**하게
    하여 **데이터 무결성을 보장**하는 것이다.

### `synchronized` 키워드

```java
// 방법 1: 메소드 전체 동기화
class Counter {
    private int c = 0;
    public synchronized void increment() { c++; }
    public synchronized void decrement() { c--; }
    public int value() { return c; }
}

// 방법 2: 특정 블록만 동기화 (더 세밀한 제어 가능)
class Counter {
    private int c = 0;
    public void increment() {
        synchronized(this) { c++; }
    }
    public void decrement() {
        synchronized(this) { c--; }
    }
    public int value() { return c; }
}
```

- `synchronized` 메소드를 실행하려면 해당 **객체에 대한 lock**을 획득해야 함
- lock을 가진 스레드가 작업 중이면, 다른 스레드는 **lock이 해제될 때까지 대기**

---

## 8. 시험 출제 포인트 정리

| 포인트 | 내용 |
|:---|:---|
| 스레드 생성 방식 차이 | `Thread` 상속 vs `Runnable` 구현. `Runnable`이 더 유연함 (다중 상속 불가 문제 해결) |
| `start()` vs 실행 | `start()` 호출 → 바로 Running이 아닌 **Runnable(대기)** 상태 |
| Not Running 진입 | `sleep()`, `join()`, `wait()` 호출 시 **Not Running** 상태 |
| `wait()`/`notify()` 소속 | `Thread` 클래스가 아닌 **`Object` 클래스** 소속 |
| 동기화의 목적 | '순서대로 실행'이 아닌 **'한 번에 하나의 스레드만 공유 자원 접근(상호 배제)'** |
| `synchronized` 키워드 | 동기화 메소드 또는 블록에 사용. `wait()`/`notify()`는 반드시 내부에서만 호출 |

---

## 9. 기출 퀴즈

**Q1.** 스레드 동기화와 관련된 다음 설명 중 올바른 것은?

1. 메소드 `interrupt()`는 현재 스레드가 인터럽트를 받은 적이 있는지 검사한다.
2. 메소드 `notify()`는 현재 실행 중인 스레드를 정해진 시간 동안 중지시킨다.
3. 메소드 `wait()`는 대기 상태의 스레드들 가운데 하나를 기다리게 한다.
4. 메소드 `join()`은 `this` 스레드가 종료될 때까지 현재 스레드가 기다린다.

??? success "정답: 4번"
    `t.join()`을 호출하면, 해당 코드를 실행 중인 '현재 스레드'는 대상 스레드(`t`)의 작업이 완전히 종료될 때까지 Not Running 상태로 대기한다.

    - ❌ 1번: `interrupt()`는 대기 상태(`sleep`, `wait`, `join`)의 스레드를 **깨워** `InterruptedException`을 발생시킨다.
    - ❌ 2번: `notify()`는 `wait()`로 인해 대기 중인 다른 스레드를 깨운다. 시간 지정 중지는 `sleep()`.
    - ❌ 3번: `wait()`는 현재 실행 중인 스레드 **스스로**를 대기 상태(Not Running)로 만든다.

---

**Q2.** 스레드 동기화의 의미를 가장 잘 설명한 것은?

1. 메인 스레드가 가장 마지막에 종료되는 것을 보장하는 것
2. 공유 객체에 여러 스레드들이 동시 접근할 수 있게 하는 것
3. 한순간에 한 스레드만 공유 객체에 접근할 수 있게 하는 것
4. 여러 개의 스레드들이 순서대로 하나씩 수행되게 하는 것

??? success "정답: 3번"
    스레드 동기화의 핵심은 **상호 배제(Mutual Exclusion)**다. 여러 스레드가 공유 자원을 다룰 때 간섭(Interference)으로 인한 데이터 훼손을 막기 위해, 한 번에 오직 하나의 스레드만 해당 자원에 접근(Lock 획득)할 수 있도록 보장하는 것이다.

---

**Q3.** 여러 스레드가 공유 객체를 사용할 때, 한 스레드가 공유 객체의 `[__________]` 메소드를 실행 중이라면 다른 스레드가 동일 객체에 접근할 수 없다. 빈칸에 들어갈 자바 키워드는?

??? success "정답: `synchronized`"
    자바에서 스레드 동기화를 구현하기 위해 사용하는 키워드는 `synchronized`다. 메소드 선언부나 특정 블록에 이 키워드를 사용하면, 해당 영역은 한 번에 하나의 스레드만 실행할 수 있도록 잠금(Lock)이 설정된다.
