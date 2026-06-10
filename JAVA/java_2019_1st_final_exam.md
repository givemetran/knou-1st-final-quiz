# 2019년 1학기 기말 기출 문제 풀이 — Java 프로그래밍

> **시험 범위 요약:** 배열·인터페이스 / 클래스 상속·다형성 / 문자열 처리 / 파일 입출력·예외처리 / 컬렉션 프레임워크 / 멀티스레딩 / AWT·GUI / JDBC

---

## 목차

1. [제1장 — 배열과 인터페이스 (문제 36~37)](#제1장--배열과-인터페이스)
2. [제2장 — 클래스 상속과 다형성 (문제 38~39)](#제2장--클래스-상속과-다형성)
3. [제3장 — 문자열 처리 (문제 40~41)](#제3장--문자열-처리)
4. [제4장 — 파일 입출력과 예외처리 (문제 42~44)](#제4장--파일-입출력과-예외처리)
5. [제5장 — 컬렉션 프레임워크 (문제 45~48)](#제5장--컬렉션-프레임워크)
6. [제6장 — 멀티스레딩 (문제 49~53)](#제6장--멀티스레딩)
7. [제7장 — AWT와 GUI 프로그래밍 (문제 54~58)](#제7장--awt와-gui-프로그래밍)
8. [제8장 — JDBC 프로그래밍 (문제 59~60)](#제8장--jdbc-프로그래밍)

---

## 제1장 — 배열과 인터페이스

### 문제 36. 배열을 사용하는 다음 문장 중 올바른 것은?

| 번호 | 보기 |
|:---:|:---|
| **① ✅** | `int[] a = new int[10];` |
| ② | `int b[] = { { 1, 2, 3 }, { 4, 5 } };` |
| ③ | `int[] c; c = { 1, 2, 3, 4 };` |
| ④ | `int[][] d = new int[10];` |

**정답: ①**

#### 각 선택지 해설

| 번호 | 판정 | 이유 |
|:---:|:---:|:---|
| ① | 정답 | 크기가 10인 1차원 `int` 배열을 올바르게 선언·생성한 문장 |
| ② | 오답 | 가변 길이(jagged) 초기화를 하려면 `int[][] b = ...` 형태로 2차원 타입을 명시해야 함 |
| ③ | 오답 | 배열 선언 이후 별도 문장에서 `{}`만으로 초기화 불가. `c = new int[]{1,2,3,4};` 처럼 `new` 연산자 필요 |
| ④ | 오답 | 2차원 배열 생성 시 첫 번째 차원 크기는 반드시 지정해야 함. 올바른 형태: `new int[10][]` 또는 `new int[10][10]` |

#### 보충 개념 — 배열 선언·초기화 패턴

```java
// 1차원 — 방법 3가지
int[] a1 = new int[5];               // 크기만 지정, 0으로 초기화
int[] a2 = {1, 2, 3, 4, 5};          // 선언과 동시에 초기화
int[] a3; a3 = new int[]{1,2,3,4,5}; // 선언 후 초기화 (new 필수!)

// 2차원 — 정방 배열 vs 가변(jagged) 배열
int[][] b1 = new int[3][4];          // 3행 4열 정방 배열
int[][] b2 = new int[3][];           // 행 수만 지정, 각 행 길이는 별도 할당
b2[0] = new int[]{1, 2};
b2[1] = new int[]{3, 4, 5};
```

---

### 문제 37. 인터페이스 내에서 기본 몸체(구현부)를 가지는 메서드를 정의할 때 필요한 키워드는?

```java
public interface Test {
    ______ void aMethod(String aValue) {
        System.out.println("Hi " + aValue);
    }
}
```

| 번호 | 보기 |
|:---:|:---|
| ① | `public` |
| ② | `final` |
| ③ | `abstract` |
| **④ ✅** | `default` |

**정답: ④**

#### 해설

Java 8 이전에는 인터페이스의 모든 메서드가 추상 메서드여야 했습니다. Java 8부터 `default` 키워드를 붙여 **구현부를 포함한 메서드**를 인터페이스에 정의할 수 있게 되었습니다.

```java
public interface Greetable {
    // 추상 메서드 — 구현 클래스가 반드시 오버라이드
    void hello();

    // 디폴트 메서드 — 구현 클래스가 선택적으로 오버라이드
    default void goodbye(String name) {
        System.out.println("Bye " + name);
    }

    // 정적 메서드 — Java 8 추가, 인터페이스명으로 직접 호출
    static void info() {
        System.out.println("Greetable interface v1.0");
    }
}
```

#### `default` 메서드를 도입한 이유

기존 인터페이스를 구현한 수많은 클래스를 **수정하지 않고도** 인터페이스에 새 기능을 추가할 수 있습니다. 예를 들어 `java.util.Collection`에 `forEach()`, `stream()` 등을 `default`로 추가했기 때문에 기존 구현체들이 그대로 동작합니다.

---

## 제2장 — 클래스 상속과 다형성

### [38~39 공통 코드]

```java
class Employee {
    int nSalary;
    String szDept;
    public void doJob() {
        System.out.println("do something");
    }
}

class Salesman extends Employee {
    public Salesman() {
        szDept = "Sales. Dept";
    }
    public void doJob() {
        System.out.println("do sales");
    }
}

class Developer extends Employee {
    public Developer() {
        szDept = "Dev. Dept";
    }
    public void doJob() {
        System.out.println("do development");
    }
}

public class EmployeeTest {
    public static void main(String args[]) {
        Employee emp1, emp2;
        emp1 = new Salesman();
        emp2 = new Developer();
        emp1.doJob();
        emp2.doJob();
    }
}
```

---

### 문제 38. 위 프로그램에 관한 설명으로 잘못된 것은?

| 번호 | 보기 |
|:---:|:---|
| ① | 클래스 간의 상속 관계가 존재한다. |
| ② | `Employee` 클래스를 이용하여 자식 클래스를 정의하였다. |
| **③ ✅** | **부모 클래스가 추상 클래스로 정의되어 있다.** |
| ④ | 부모 유형의 변수에 자식 객체가 대입되었다. |

**정답: ③** (잘못된 설명)

#### 해설

`Employee`에는 `abstract` 키워드가 없으므로 **일반(Concrete) 클래스**입니다. 추상 클래스로 정의하려면 아래와 같이 작성해야 합니다.

```java
abstract class Employee {          // abstract 키워드 필요
    abstract void doJob();         // 추상 메서드 — 구현 없음
}
```

나머지 선택지가 옳은 이유:

| 선택지 | 근거 |
|:---:|:---|
| ① | `Salesman extends Employee`, `Developer extends Employee` 로 상속 관계 존재 |
| ② | `extends Employee`를 통해 자식 클래스 정의 |
| ④ | `Employee emp1 = new Salesman();` — 부모 타입 변수에 자식 객체 대입(업캐스팅) |

---

### 문제 39. 위 프로그램 실행 결과는?

| 번호 | 보기 |
|:---:|:---|
| ① | `do something` / `do something` |
| ② | `do sales` / `do something` |
| ③ | `do something` / `do sales` |
| **④ ✅** | `do sales` / `do development` |

**정답: ④**

#### 해설 — 동적 바인딩(Dynamic Binding)

Java는 오버라이딩된 메서드를 호출할 때 **변수의 선언 타입이 아닌, 실제 생성된 객체의 타입**에 정의된 메서드를 실행합니다. 이를 **동적 바인딩** 또는 **런타임 다형성**이라고 합니다.

```
emp1 → Salesman 객체  ─→  Salesman.doJob() → "do sales"
emp2 → Developer 객체 ─→  Developer.doJob() → "do development"
```

> **핵심 규칙:** 메서드 탐색 순서는 항상 **실제 객체 타입 → 부모 클래스** 순이며,
> 필드(변수)는 반대로 참조 변수의 선언 타입 기준으로 접근됩니다.

---

## 제3장 — 문자열 처리

### [40~41 공통 코드]

```java
public class StringTest {
    public static void main(String args[]) {
        final String aValue = "abcde";
        String str = new String();
        for (int i = 0; i < 1000; i++)
            str = str + aValue;
        System.out.println(str);
    }
}
```

---

### 문제 40. 위 코드에서 결과 타입이 `String`이 아닌 것은?

| 번호 | 표현식 | 결과 타입 |
|:---:|:---|:---:|
| ① | `"abcde"` | `String` |
| ② | `new String()` | `String` |
| **③ ✅** | `i < 1000` | **`boolean`** |
| ④ | `str + aValue` | `String` |

**정답: ③**

`i < 1000`은 비교 연산자의 결과이므로 `true` 또는 `false`를 반환하는 **`boolean` 타입**입니다.

---

### 문제 41. 위 프로그램에 관한 설명으로 잘못된 것은?

| 번호 | 보기 |
|:---:|:---|
| ① | 컴파일 또는 실행 오류는 발생하지 않는다. |
| ② | `for`문을 수행할 때마다 새로운 `String` 객체가 생성된다. |
| ③ | `immutable` 클래스인 `String`을 사용하여 메모리 낭비가 심하다. |
| **④ ✅** | **반복 횟수가 커질수록 평균 실행 속도는 점점 빨라진다.** |

**정답: ④** (잘못된 설명)

#### 해설 — `String` 불변성(Immutability)과 성능 문제

`String`은 **불변(Immutable)** 객체입니다. `str = str + aValue;`가 실행될 때마다 기존 문자열이 수정되는 것이 아니라 **새로운 `String` 객체**가 힙 메모리에 생성됩니다.

```
[0회]  str = ""           (5글자)
[1회]  str = "abcde"      (10글자) — 새 객체 생성
[2회]  str = "abcdeabcde" (15글자) — 새 객체 생성
...
[n회]  str = "abcde" × n  — 매번 새 객체 생성, 이전 객체는 GC 대상
```

반복 횟수가 증가할수록 객체 크기가 선형적으로 커지고, 그에 따라 복사 비용과 GC 부담이 **점점 증가**하므로 실행 속도는 느려집니다.

#### 개선 방법 — `StringBuilder` 사용

```java
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 1000; i++)
    sb.append(aValue);   // 동일 객체에 계속 추가 — 새 객체 생성 없음
System.out.println(sb.toString());
```

| 클래스 | 가변 여부 | 스레드 안전 | 성능 |
|:---:|:---:|:---:|:---:|
| `String` | 불변 | ✅ | 반복 연결 시 느림 |
| `StringBuilder` | 가변 | ❌ | 빠름 (단일 스레드 권장) |
| `StringBuffer` | 가변 | ✅ | `StringBuilder`보다 약간 느림 |

---

## 제4장 — 파일 입출력과 예외처리

### [42~43 공통 코드]

```java
public class CopyFile {
    public static void main(String args[]) {
        __ㄱ__ in = null;
        __ㄴ__ out = null;
        try {
            in = new __ㄱ__("input.txt");
            out = new __ㄴ__("output.txt");
            int c;
            while ((c = in.read()) != -1) {
                out.write(c);
            }
            in.close();
            out.close();
        } __ㄷ__ {
            System.out.println(e);
        }
    }
}
```

---

### 문제 42. 2바이트 문자 단위로 읽고 쓸 때 ㄱ과 ㄴ에 들어갈 클래스는?

| 번호 | ㄱ (읽기) | ㄴ (쓰기) |
|:---:|:---|:---|
| ① | `FileInputStream` | `FileOutputStream` |
| ② | `FileOutputStream` | `FileInputStream` |
| **③ ✅** | **`FileReader`** | **`FileWriter`** |
| ④ | `FileWriter` | `FileReader` |

**정답: ③**

#### 해설 — Java I/O 스트림 분류

| 구분 | 바이트 스트림 (1바이트) | 문자 스트림 (2바이트) |
|:---:|:---:|:---:|
| 읽기 | `InputStream` 계열 | `Reader` 계열 |
| 쓰기 | `OutputStream` 계열 | `Writer` 계열 |
| 파일 읽기 | `FileInputStream` | **`FileReader`** |
| 파일 쓰기 | `FileOutputStream` | **`FileWriter`** |
| 버퍼링 | `BufferedInputStream` | `BufferedReader` |

문자 단위(2바이트, 유니코드) 처리가 필요할 때는 반드시 `Reader`/`Writer` 계열을 사용합니다. 한글 텍스트 파일을 다룰 때 바이트 스트림을 쓰면 인코딩 문제가 발생할 수 있습니다.

---

### 문제 43. 예외처리를 위해 ㄷ에 들어갈 내용은?

| 번호 | 보기 |
|:---:|:---|
| ① | `catch (java.io.IOException)` |
| **② ✅** | **`catch (java.io.IOException e)`** |
| ③ | `catch (jaca.io.IOException ex)` *(오타: `jaca`)* |
| ④ | `finally` |

**정답: ②**

#### 해설

`catch` 블록의 올바른 문법: `catch (예외클래스 변수명)`. 코드 내부에서 `System.out.println(e);`로 변수 `e`를 사용하고 있으므로 변수명이 반드시 `e`여야 합니다. ③번은 패키지명(`jaca`)이 오타입니다.

```java
try {
    // 예외 발생 가능 코드
} catch (java.io.IOException e) {   // ← 올바른 형태
    System.out.println(e);
} finally {
    // 예외 발생 여부와 무관하게 항상 실행 (자원 해제 등)
}
```

> **참고:** Java 7 이상에서는 `try-with-resources` 구문을 사용하면 `close()`를 자동으로 호출합니다.
> ```java
> try (FileReader in = new FileReader("input.txt");
>      FileWriter out = new FileWriter("output.txt")) {
>     int c;
>     while ((c = in.read()) != -1) out.write(c);
> } catch (IOException e) {
>     System.out.println(e);
> }
> ```

---

### 문제 44. 다음을 설명하는 인터페이스/클래스는?

- `java.nio.file` 패키지에 존재하며 `java.io.File` 클래스를 대신한다.
- 파일시스템의 파일·디렉터리 **경로를 표현**한다.
- 경로의 비교·조작·요소 조회 기능을 제공한다.

| 번호 | 보기 |
|:---:|:---|
| ① | `Buffer` |
| **② ✅** | **`Path`** |
| ③ | `FileReader` |
| ④ | `FileChannel` |

**정답: ②**

#### 해설

Java 7에서 도입된 **NIO.2** API의 핵심 인터페이스입니다. `java.io.File`의 한계(예외 처리 부재, OS별 동작 차이 등)를 보완합니다.

```java
import java.nio.file.*;

Path p = Paths.get("/home/user/docs/report.txt");

System.out.println(p.getFileName());   // report.txt
System.out.println(p.getParent());     // /home/user/docs
System.out.println(p.getRoot());       // /

// 파일 존재 여부, 크기 등 — Files 유틸리티 클래스와 함께 사용
boolean exists = Files.exists(p);
long size = Files.size(p);
```

---

## 제5장 — 컬렉션 프레임워크

### [45~47 공통 코드]

```java
import java.util.*;
public class ArrayListTest {
    public static void main(String args[]) {
        __ㄱ__
        list.add("one");
        list.add("three");
        list.add("two");
        list.add(1, "one");  // 인덱스 1 위치에 삽입

        __ㄴ__
    }
}
```

---

### 문제 45. ㄱ에 들어갈 올바른 선언은?

| 번호 | 보기 |
|:---:|:---|
| ① | `List<> list = new ArrayList<>();` |
| ② | `List<Integer> list = new ArrayList<Integer>();` |
| **③ ✅** | **`List<String> list = new ArrayList<String>();`** |
| ④ | `ArrayList<String> list = new List<String>();` |

**정답: ③**

#### 해설

- 코드에서 `"one"`, `"three"`, `"two"` 등 **문자열(`String`)** 을 추가하고 있으므로 제네릭 타입은 `<String>`이어야 합니다.
- `List`는 **인터페이스**이므로 `new List<>()` 형태로 인스턴스를 직접 생성할 수 없습니다(④ 오답).
- `List<String> list = new ArrayList<String>();` 형태로 인터페이스 타입에 구현 클래스 객체를 대입하는 것이 표준 패턴입니다(다형성).

```java
// Java 7+ 다이아몬드 연산자 — 타입 추론으로 우변 생략 가능
List<String> list = new ArrayList<>();
```

---

### 문제 46. `for-each` 구문으로 원소를 순서대로 출력하는 ㄴ에 들어갈 코드는?

| 번호 | 보기 |
|:---:|:---|
| ① | `for (s : list) System.out.println(s);` |
| ② | `for (s : ArrayList list) System.out.println(s);` |
| **③ ✅** | **`for (String s : list) System.out.println(s);`** |
| ④ | `for (String s : ArrayList list) System.out.println(s);` |

**정답: ③**

향상된 `for`문(for-each)의 문법:

```java
for (타입 변수명 : Iterable객체) {
    // 반복 실행 코드
}
```

리스트 원소가 `String`이므로 `for (String s : list)`가 올바른 형태입니다. ①은 타입 선언 누락, ②④는 컬렉션 객체 선언부에 타입을 잘못 기재한 오답입니다.

---

### 문제 47. 위 코드의 출력 결과는?

| 번호 | 보기 |
|:---:|:---|
| ① | `one` / `two` / `three` |
| **② ✅** | **`one` / `one` / `three` / `two`** |
| ③ | `one` / `three` / `two` / `one` |
| ④ | 결과를 예측할 수 없다 |

**정답: ②**

#### 단계별 추적

| 단계 | 코드 | 리스트 상태 |
|:---:|:---|:---|
| 1 | `list.add("one")` | `["one"]` |
| 2 | `list.add("three")` | `["one", "three"]` |
| 3 | `list.add("two")` | `["one", "three", "two"]` |
| 4 | `list.add(1, "one")` | `["one", **"one"**, "three", "two"]` (인덱스 1에 삽입, 나머지 뒤로 밀림) |

출력: `one` → `one` → `three` → `two`

---

### 문제 48. `HashMap`에서 원소를 읽거나 추가할 때 사용하는 메서드는?

| 번호 | 읽기 | 추가 |
|:---:|:---:|:---:|
| ① | `delete(키)` | `insert(원소)` |
| ② | `pop()` | `push(원소)` |
| ③ | `remove(키)` | `add(키, 값)` |
| **④ ✅** | **`get(키)`** | **`put(키, 값)`** |

**정답: ④**

#### `HashMap` 주요 메서드 정리

```java
Map<String, Integer> map = new HashMap<>();

// 추가
map.put("apple", 3);
map.put("banana", 5);

// 읽기
int count = map.get("apple");   // 3

// 존재 여부
boolean has = map.containsKey("banana");  // true

// 삭제
map.remove("apple");

// 순회
for (Map.Entry<String, Integer> entry : map.entrySet()) {
    System.out.println(entry.getKey() + " = " + entry.getValue());
}
```

> `Map` 계열 컬렉션은 **키(Key)–값(Value) 쌍**으로 데이터를 관리합니다.
> `HashMap`은 키의 순서를 보장하지 않으며, 순서가 필요하면 `LinkedHashMap`, 정렬이 필요하면 `TreeMap`을 사용합니다.

---

## 제6장 — 멀티스레딩

### [49~53 공통 코드]

```java
class Counter {
    private int c = 0;
    public void increment() { c++; }
    public int getValue() { return c; }
}

class MyThread __ㄱ__ Thread {
    Counter c;
    public MyThread(Counter c) { this.c = c; }
    public void run() {
        for (int i = 0; i < 10000; i++)
            c.increment();
    }
}

public class CounterTest {
    public static void main(String args[]) __ㄴ__ Exception {
        Counter c = new Counter();
        Thread t1 = new MyThread(c); t1.start();
        Thread t2 = new MyThread(c); t2.start();
        __ㄷ__
        System.out.println(c.getValue());
    }
}
```

---

### 문제 49. 위 코드에서 공유 자원에 해당하는 것은?

| 번호 | 보기 |
|:---:|:---|
| ① | `Account` 객체 |
| **② ✅** | **`Counter` 객체** |
| ③ | `increment()` 메서드 |
| ④ | `getValue()` 메서드 |

**정답: ②**

`main()`에서 생성된 **단 하나의 `Counter c` 객체**를 `t1`과 `t2` 두 스레드가 공유합니다. 두 스레드가 동시에 `c.increment()`를 호출하면 **경쟁 조건(Race Condition)** 이 발생할 수 있습니다.

---

### 문제 50. ㄱ에 들어갈 키워드는?

| 번호 | 보기 |
|:---:|:---|
| ① | `Runnable` |
| ② | `SubClass` |
| **③ ✅** | **`extends`** |
| ④ | `implements` |

**정답: ③**

`Thread`는 **클래스**이므로 상속받을 때 `extends`를 사용합니다.

#### 스레드 구현 방법 비교

| 방법 | 키워드 | 특징 |
|:---:|:---:|:---|
| `Thread` 클래스 상속 | `extends Thread` | 단순하지만 다른 클래스 상속 불가 |
| `Runnable` 인터페이스 구현 | `implements Runnable` | 다른 클래스 상속 가능, 권장 방법 |
| 람다 표현식 (Java 8+) | — | `new Thread(() -> { ... }).start();` |

```java
// Runnable 방식 (권장)
class MyRunnable implements Runnable {
    public void run() { /* 스레드 실행 코드 */ }
}
Thread t = new Thread(new MyRunnable());
t.start();
```

---

### 문제 51. `increment()` 메서드를 동기화할 때 잘못된 선언은?

| 번호 | 보기 |
|:---:|:---|
| ① | `public void increment() { synchronized(this) { c++; } }` |
| ② | `synchronized public void increment() { c++; }` |
| ③ | `public synchronized void increment() { c++; }` |
| **④ ✅** | **`public void synchronized increment() { c++; }`** |

**정답: ④** (문법 오류)

`synchronized`는 반환 타입(`void`) **앞**에 위치해야 합니다. 반환 타입 뒤에는 올 수 없습니다.

#### `synchronized` 사용 위치

```java
// 방법 1: 메서드 전체에 적용 (권장)
public synchronized void increment() { c++; }

// 방법 2: 접근 제어자 앞에 적용 (컴파일은 되나 비표준)
synchronized public void increment() { c++; }

// 방법 3: 메서드 내부 블록에 적용 (더 세밀한 제어)
public void increment() {
    synchronized (this) { c++; }
}

// 오류: 반환 타입 뒤에는 불가
public void synchronized increment() { c++; }  // ❌ 컴파일 에러
```

---

### 문제 52. 두 스레드 종료 후 최종 값을 출력하기 위해 ㄷ에 들어갈 코드는?

| 번호 | 보기 |
|:---:|:---|
| **① ✅** | **`t1.join(); t2.join();`** |
| ② | `t1.notify(); t2.notify();` |
| ③ | `t1.sleep(); t2.sleep();` |
| ④ | `Thread.yield();` |

**정답: ①**

#### 해설 — `join()` 메서드

`join()`은 해당 스레드가 **완전히 종료될 때까지** 호출한 스레드(여기서는 `main`)를 대기시킵니다.

```
main 스레드:  start → t1.join() → (t1 종료 대기) → t2.join() → (t2 종료 대기) → getValue() 출력
t1 스레드:              ─────────────────────────── 10000회 increment ──────┘
t2 스레드:              ─────────────────────────────────── 10000회 increment ──────┘
```

| 메서드 | 역할 |
|:---|:---|
| `join()` | 해당 스레드 종료까지 현재 스레드 대기 |
| `sleep(ms)` | 지정 시간만큼 현재 스레드 일시 정지 (인스턴스 메서드 아님) |
| `notify()` | `wait()` 중인 스레드 하나를 깨움 |
| `yield()` | 다른 스레드에게 CPU 양보 (종료 보장 없음) |

---

### 문제 53. ㄴ에 들어갈 키워드는?

| 번호 | 보기 |
|:---:|:---|
| ① | `throw` |
| **② ✅** | **`throws`** |
| ③ | `synchronize` |
| ④ | `interrupt` |

**정답: ②**

`join()` 메서드는 `InterruptedException`(Checked Exception)을 발생시킬 수 있습니다. 메서드 내부에서 `try-catch`로 처리하지 않는다면 메서드 선언부에 `throws`로 예외를 전파해야 합니다.

```java
public static void main(String args[]) throws Exception {
    // join()이 InterruptedException을 발생시킬 수 있으므로
    // throws로 선언하거나 try-catch로 감싸야 함
    t1.join();
    t2.join();
}
```

| 키워드 | 역할 |
|:---:|:---|
| `throw` | 메서드 **내부**에서 예외 객체를 직접 발생시킴 (`throw new IOException()`) |
| `throws` | 메서드 **선언부**에 처리하지 않은 예외를 호출자에게 전파함을 명시 |

---

## 제7장 — AWT와 GUI 프로그래밍

### 문제 54. AWT의 `List` 컨트롤에 관한 설명으로 잘못된 것은?

*(그림: Red, Green, Blue, Yellow 항목이 있는 스크롤 가능한 리스트 박스)*

| 번호 | 보기 |
|:---:|:---|
| ① | 리스트박스라고도 하며 스크롤이 가능하다. |
| ② | 목록에 있는 항목 중 다중 선택이 가능하다. |
| ③ | 항목을 선택하거나 더블클릭할 때 이벤트가 발생한다. |
| **④ ✅** | **항목을 불러올 때 사용하는 모달 대화상자이다.** |

**정답: ④** (잘못된 설명)

`List`는 화면에 배치되는 **일반 컴포넌트**입니다. **모달 대화상자(Modal Dialog)** 는 사용자 입력을 독점하는 팝업 창(예: `FileDialog`, `Dialog`)을 의미하며 전혀 다른 개념입니다.

---

### [55~58 공통 코드]

```java
import java.awt.*;
import java.awt.event.*;

class MyListener __ㄱ__ {
    public void actionPerformed(ActionEvent ev) {
        System.out.println(ev.getActionCommand());
    }
}

public class ButtonTest extends Frame {
    public ButtonTest(String title) {
        super(title);
        setLayout(new __ㄴ__());
        Button b1 = new Button("버튼1"); add(b1);
        Button b2 = new Button("버튼2"); add(b2);
        Button b3 = new Button("버튼3"); add(b3);
        Button b4 = new Button("버튼4"); add(b4);
        Button b5 = new Button("버튼5"); add(b5);

        b1.__ㄷ__;

        this.setSize(400, 100);
        setVisible(true);
    }
    public static void main(String args[]) {
        new ButtonTest("Test Program");
    }
}
```

---

### 문제 55. `import` 구문의 의미를 가장 잘 설명한 것은?

| 번호 | 보기 |
|:---:|:---|
| **① ✅** | **아래 나오는 클래스 정의에서 다른 패키지에 존재하는 클래스나 인터페이스를 사용하려는 것이다.** |
| ② | 아래 나오는 두 클래스 정의가 위치할 패키지를 결정하는 것이다. |
| ③ | 패키지 두 개를 새롭게 정의하는 것이다. |
| ④ | 기존 패키지를 상속받아 새로운 패키지를 정의하는 것이다. |

**정답: ①**

`import`는 다른 패키지에 정의된 클래스/인터페이스를 **단순 이름(Simple Name)** 으로 참조할 수 있게 해주는 선언입니다. 패키지를 정의하거나 생성하는 것이 아닙니다.

```java
import java.awt.*;          // java.awt 패키지의 모든 클래스 사용
import java.awt.event.*;    // java.awt.event 패키지의 모든 클래스 사용

// import 없이 사용하려면 전체 경로(Fully Qualified Name)를 써야 함
java.awt.Button b = new java.awt.Button("OK");
```

---

### 문제 56. `ActionEvent`를 처리하는 리스너 클래스 정의 시 ㄱ에 들어갈 내용은?

| 번호 | 보기 |
|:---:|:---|
| **① ✅** | **`implements ActionListener`** |
| ② | `extends ActionListener` |
| ③ | `implements ActionAdapter` |
| ④ | `extends ActionAdapter` |

**정답: ①**

`ActionListener`는 **인터페이스**이므로 `implements`로 구현합니다. `ActionAdapter`라는 클래스는 AWT에 존재하지 않습니다. (참고: `MouseAdapter`, `WindowAdapter` 등의 Adapter 클래스는 존재하며, 이것들은 `abstract class`로 빈 메서드를 제공합니다.)

---

### 문제 57. 버튼이 왼쪽에서 오른쪽으로 일렬로 배치된 결과를 보여주는 레이아웃 매니저는?

| 번호 | 보기 |
|:---:|:---|
| ① | `GridLayout` |
| **② ✅** | **`FlowLayout`** |
| ③ | `BorderLayout` |
| ④ | `ButtonAreaLayout` |

**정답: ②**

#### AWT 레이아웃 매니저 비교

| 레이아웃 | 배치 방식 | 기본 적용 대상 |
|:---:|:---|:---:|
| `FlowLayout` | 왼→오, 공간 부족 시 다음 줄로 | `Panel`, `Applet` |
| `BorderLayout` | North/South/East/West/Center 5영역 | `Frame`, `Dialog` |
| `GridLayout` | 균등한 행·열 격자 | — |
| `GridBagLayout` | 셀 병합 가능한 유연한 격자 | — |
| `CardLayout` | 카드처럼 여러 화면 전환 | — |

---

### 문제 58. 버튼 `b1`에 `ActionEvent`를 등록하기 위해 ㄷ에 들어갈 내용은?

| 번호 | 보기 |
|:---:|:---|
| ① | `addWindowListener()` |
| ② | `addWindowListener(new MyListener())` |
| ③ | `addActionListener()` |
| **④ ✅** | **`addActionListener(new MyListener())`** |

**정답: ④**

버튼의 클릭 이벤트를 등록하려면 `addActionListener()`를 사용하고, 인수로는 `ActionListener`를 구현한 객체인 `new MyListener()`를 전달합니다.

```java
b1.addActionListener(new MyListener());

// 익명 클래스 방식
b1.addActionListener(new ActionListener() {
    public void actionPerformed(ActionEvent e) {
        System.out.println(e.getActionCommand());
    }
});

// 람다 방식 (Java 8+)
b1.addActionListener(e -> System.out.println(e.getActionCommand()));
```

---

## 제8장 — JDBC 프로그래밍

### [59~60 공통 코드]

```java
import java.sql.*;
public class JDBCTest {
    public static void main(String[] args) {
        Connection conn = null;
        PreparedStatement ps = null;
        int resultCount = 0;
        try {
            conn = DriverManager.getConnection(url, user, pass);
            String query = "insert into book values(?, ?, ?)";

            ps = conn.__ㄱ__(query);
            ps.setString(1, "삼국지");
            ps.setString(2, "나관중");
            ps.setInt(3, 500);

            resultCount = ps.__ㄴ__();
        } catch (Exception ex) {
            // 생략
        }
    }
}
```

---

### 문제 59. `PreparedStatement` 객체를 생성하기 위해 ㄱ에 들어갈 메서드는?

| 번호 | 보기 |
|:---:|:---|
| ① | `prepare` |
| ② | `create` |
| **③ ✅** | **`prepareStatement`** |
| ④ | `createStatement` |

**정답: ③**

`?` 파라미터를 포함한 SQL을 실행하려면 `Connection.prepareStatement(sql)` 메서드로 `PreparedStatement` 객체를 생성해야 합니다.

#### `Statement` vs `PreparedStatement`

| 구분 | `Statement` | `PreparedStatement` |
|:---:|:---|:---|
| 생성 | `conn.createStatement()` | `conn.prepareStatement(sql)` |
| SQL 파라미터 | 문자열 직접 연결 | `?` 플레이스홀더 사용 |
| SQL 인젝션 | 취약 | 방어 |
| 성능 (반복 실행) | 매번 파싱 | 한 번 파싱 후 재사용 (유리) |

---

### 문제 60. INSERT 쿼리를 실행하기 위해 ㄴ에 들어갈 메서드는?

| 번호 | 보기 |
|:---:|:---|
| ① | `getResultSet` |
| ② | `execute` |
| ③ | `executeQuery` |
| **④ ✅** | **`executeUpdate`** |

**정답: ④**

#### JDBC 쿼리 실행 메서드 구분

| 메서드 | 사용 SQL | 반환 타입 |
|:---|:---:|:---:|
| `executeQuery()` | `SELECT` | `ResultSet` |
| `executeUpdate()` | `INSERT` / `UPDATE` / `DELETE` / DDL | `int` (영향받은 행 수) |
| `execute()` | 임의의 SQL | `boolean` |

```java
// INSERT — executeUpdate() 사용
ps.setString(1, "삼국지");
ps.setString(2, "나관중");
ps.setInt(3, 500);
int affected = ps.executeUpdate();   // 삽입된 행 수 반환 (성공 시 1)

// SELECT — executeQuery() 사용
PreparedStatement ps2 = conn.prepareStatement("SELECT * FROM book WHERE title = ?");
ps2.setString(1, "삼국지");
ResultSet rs = ps2.executeQuery();
while (rs.next()) {
    System.out.println(rs.getString("author"));
}
```

---

*문서 끝*
