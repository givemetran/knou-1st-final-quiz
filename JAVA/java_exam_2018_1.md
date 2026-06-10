# Java 프로그래밍 기말고사 기출문제 해설
> 2018년 1학기 | 문제 36~60번

---

## 목차

1. [Java 기본 환경 및 문법 (문제 36~38)](#1-java-기본-환경-및-문법-문제-3638)
2. [객체지향 프로그래밍 (문제 39~43)](#2-객체지향-프로그래밍-문제-3943)
3. [제네릭, 문자열, 컬렉션 (문제 44~50)](#3-제네릭-문자열-컬렉션-문제-4450)
4. [스레드 (문제 51~53)](#4-스레드-thread-문제-5153)
5. [GUI 프로그래밍 AWT/Swing (문제 54~58)](#5-gui-프로그래밍-awtswing-문제-5458)
6. [데이터베이스 연동 JDBC (문제 59~60)](#6-데이터베이스-연동-jdbc-문제-5960)

---

## 1. Java 기본 환경 및 문법 (문제 36~38)

### 문제 36. Java 프로그램 실습 환경

**Q. Java 프로그램을 실습하기 위해 필요한 것이 아닌 것은?**

① Java Platform
② Java VM
③ JDK
④ Eclipse for JavaScript

**정답: ④**

> **핵심 개념** — Java 개발 환경 구성 요소

| 구성 요소 | 역할 |
|---|---|
| Java Platform | Java 프로그램이 실행되기 위한 하드웨어 및 소프트웨어 환경 |
| JVM (Java VM) | `.class` 바이트코드를 OS에 맞게 해석·실행하는 가상 머신 |
| JDK | Java 개발 도구 모음 (컴파일러 `javac`, JVM 포함) |

**오답 이유:** Eclipse for JavaScript는 JavaScript 개발용 IDE이며, Java 실습과는 무관합니다.
Java 개발에는 **Eclipse IDE for Java Developers**가 필요합니다.

> **참고 — JDK / JRE / JVM 관계**
> ```
> JDK (개발 도구 전체)
> └── JRE (실행 환경)
>     └── JVM (바이트코드 실행기)
> ```

---

### 문제 37. 배열(Array) 선언과 초기화

**Q. 배열을 사용하는 다음 문장 중 잘못된 것은?**

① `int[] a = new int[10];`
② `int b[] = { 1, 2, 3, 4 };`
③ `int[] c; c = { 1, 2, 3, 4 };`
④ `int[][] d = new int[10][];`

**정답: ③**

**오답 이유:** 배열 선언과 초기화를 분리할 때는 `new int[]`를 반드시 명시해야 합니다.
중괄호 `{}`만 단독으로 사용하는 축약형은 선언과 동시에 초기화할 때만 허용됩니다.

```java
// 컴파일 에러
int[] c;
c = { 1, 2, 3, 4 };

// 올바른 방법 (선언 후 초기화)
int[] c;
c = new int[]{ 1, 2, 3, 4 };

// 올바른 방법 (선언과 동시에 초기화 — 축약형 허용)
int[] b = { 1, 2, 3, 4 };
```

> **참고 — ④번이 유효한 이유**
> `new int[10][]`는 2차원 배열의 행(row) 개수만 먼저 지정하는 문법으로,
> 각 행의 열 크기를 나중에 개별 지정할 수 있는 **가변 길이 2차원 배열**입니다.

---

### 문제 38. 변수 출력

**Q. int형 변수 `i`와 `j`값을 각각 출력하기 위해 적당한 출력문은 무엇인가?**

① `System.out.println( i + j );`
② `System.out.println( i + " " + j );`
③ `System.out.println( i , j );`
④ `System.out.println( i , "=" , j );`

**정답: ②**

**각 보기 분석:**

| 보기 | 코드 | 결과 | 이유 |
|---|---|---|---|
| ① | `System.out.println(i + j)` | `i+j` 합산값만 출력 | `int + int` → 산술 덧셈 |
| **②** | `System.out.println(i + " " + j)` | `i j` 각각 출력 | `int + String` → 문자열 결합으로 전환 |
| ③ | `System.out.println(i, j)` | 컴파일 에러 | `println`은 다중 인수 미지원 |
| ④ | `System.out.println(i, "=", j)` | 컴파일 에러 | 위와 동일 |

> `System.out.println()`은 C의 `printf`와 달리 **오버로딩된 단일 인수**만 받습니다.
> 여러 값 출력 시 `+`로 연결하거나 `printf`를 사용합니다.

---

## 2. 객체지향 프로그래밍 (문제 39~43)

### 문제 39. 상속(Inheritance)과 구현(Implementation) 규칙

**Q. B와 C가 클래스이고 Y와 Z가 인터페이스라고 가정할 때, 다음 중 올바른 것을 모두 고른 것은?**

```java
a. class A extends B, C { }
b. class A extends B, Y { }
c. class A implements Y, Z { }
d. interface X extends Y, Z { }
```

① a, b
② a, d
③ c
④ c, d

**정답: ④**

> **Java 상속·구현 규칙 요약**

| 관계 | 키워드 | 다중 여부 |
|---|---|---|
| 클래스 → 클래스 | `extends` | 단일만 가능 |
| 클래스 → 인터페이스 | `implements` | 다중 가능 |
| 인터페이스 → 인터페이스 | `extends` | 다중 가능 |

- a: 클래스 다중 상속 시도 → 컴파일 에러
- b: 클래스+인터페이스 혼용 `extends` 시도 → 컴파일 에러
- c: 인터페이스 다중 구현 → 유효
- d: 인터페이스가 인터페이스 다중 상속 → 유효

> **왜 클래스는 다중 상속이 안 되는가?**
> 두 부모 클래스가 동일한 메서드를 가질 때 어느 쪽을 호출할지 모호해지는 **다이아몬드 문제(Diamond Problem)**를 방지하기 위함입니다.

---

### 문제 40. 메서드 오버라이딩(Overriding) 규칙

**Q. 아래 메소드가 부모 클래스에서 정의되어 있으나 서브 클래스에서 재정의하고자 한다. 재정의를 위한 메소드 형식으로 적합한 것을 모두 고른 것은?**

```java
protected double computer( int x, int y )

a. protected double computer( int x, int y )
b. public double computer( int x, int y )
c. protected int computer( int x, int y )
d. private double computer( int x, int y, int z )
```

① a
② a, b
③ a, b, c
④ c, d

**정답: ②**

> **오버라이딩 3대 규칙**

| 규칙 | 설명 |
|---|---|
| 메서드 시그니처 동일 | 메서드명, 매개변수 타입·개수가 완전히 일치해야 함 |
| 반환 타입 동일 | 부모와 같은 타입 (또는 공변 반환 타입) |
| 접근 제한자 | 부모보다 같거나 더 넓어야 함 (`private` < `default` < `protected` < `public`) |

- a: 접근 제한자 동일(`protected`) → 유효
- b: 더 넓은 `public` → 유효
- c: 반환 타입이 `int`로 다름 → 컴파일 에러
- d: 매개변수가 달라 오버라이딩이 아닌 **오버로딩**이 됨

---

### 문제 41~42. 익명 클래스(Anonymous Class)

```java
public class AnonymousTest {
    public static void main(String args[]) {
        // 굵게 표시된 부분 시작
        CSuper sub = new CSuper() {
            public int b = 20;
            public void method1() { System.out.println("sub1"); }
            public void method3() { System.out.println("sub3"); }
        };
        // 굵게 표시된 부분 끝
    }
}
```

**Q41. 위 프로그램 조각에서 굵게 표시된 객체 생성 구문의 의미를 바르게 설명한 것은?**

① CSuper 클래스를 정의하며 동시에 객체를 생성한다.
② CSuper 인터페이스를 구현하는 익명 클래스를 정의하며 동시에 객체를 생성한다.
③ CSuper 클래스를 상속받는 익명 클래스를 정의하며 동시에 객체를 생성한다.
④ CSuper 클래스를 '매개변수화'하였으며 객체 생성을 할 때 자료형을 제공하고 있다.

**정답: ③**

**Q42. 위 문제의 프로그램은 AnonymousTest.java에 저장되어야 한다. 이 파일을 컴파일하면 몇 개의 클래스 파일(.class)이 생성되는가?**

① 1개　② 2개　③ 3개　④ 4개

**정답: ③**

> **익명 클래스 핵심 정리**

- 이름 없는 클래스로, **정의와 객체 생성을 한 번에** 수행
- `new 부모클래스() { ... }` 형태로 작성
- 일회성 오버라이딩이 필요할 때 유용 (주로 이벤트 리스너, Comparator 등)

**생성되는 `.class` 파일 (총 3개):**

| 파일명 | 설명 |
|---|---|
| `CSuper.class` | 부모 클래스 |
| `AnonymousTest.class` | 메인 클래스 |
| `AnonymousTest$1.class` | 익명 클래스 (컴파일러가 자동 번호 부여) |

> **다형성 주의:** `sub` 변수의 타입이 `CSuper`이므로,
> 익명 클래스 내부에서 새로 추가한 `b`나 `method3()`은 `sub`를 통해 **접근 불가** (컴파일 에러).

---

### 문제 43. 추상 클래스와 인터페이스

**Q. 다음은 추상 클래스 또는 인터페이스에 관한 일반적 설명이다. 잘못된 것은?**

① 의미적으로 유사한 클래스를 묶고자 할 때 추상 클래스를 사용한다.
② 인터페이스와 다르게 추상 클래스는 인스턴스(객체)를 생성시킬 수 있다.
③ 인터페이스는 public static final인 데이터 필드만 포함할 수 있다.
④ 추상 클래스나 인터페이스는 자식 클래스로 상속되어 사용된다.

**정답: ②**

> **왜 틀렸는가?**
> 추상 클래스(`abstract class`)도 인터페이스와 마찬가지로 `new` 키워드로 직접 인스턴스를 생성할 수 없습니다.
> 반드시 자식 클래스에서 상속·구현하여 구체화한 뒤 자식 클래스의 객체를 생성해야 합니다.

> **추상 클래스 vs 인터페이스 비교**

| 구분 | 추상 클래스 | 인터페이스 |
|---|---|---|
| 키워드 | `abstract class` | `interface` |
| 인스턴스 생성 | 불가 | 불가 |
| 일반 메서드 포함 | 가능 | 가능 (Java 8+ `default` 메서드) |
| 필드 | 가능 | 상수(`static final`)만 |
| 다중 상속 | 단일 상속 | 다중 구현 가능 |
| 생성자 | 가능 | 불가 |
| 사용 목적 | 공통 기능 + 일부 추상화 | 순수 명세(Specification) 정의 |

---

## 3. 제네릭, 문자열, 컬렉션 (문제 44~50)

### 문제 44. 제네릭(Generics)

**Q. Data가 제네릭 클래스일 때, 다음 문장의 문제점이 무엇인지 바르게 설명한 것은?**

```java
Data <int> d = new Data< >( );
```

① 제네릭 클래스 타입 매개변수로 기본 자료형을 사용할 수 없다.
② 대입 연산자의 우측에 있는 `<>`를 `<int>`로 바꾸어야 한다.
③ Raw 타입을 사용하는 경우 타입 매개변수는 Object이어야 한다.
④ 문제가 없다.

**정답: ①**

Java 제네릭은 **참조 타입(Reference Type)**만 허용합니다.
기본 자료형(Primitive Type)은 사용할 수 없으며, 대응되는 **Wrapper 클래스**를 사용해야 합니다.

| 기본 자료형 | Wrapper 클래스 |
|---|---|
| `int` | `Integer` |
| `double` | `Double` |
| `char` | `Character` |
| `boolean` | `Boolean` |
| `long` | `Long` |

```java
// 컴파일 에러
Data<int> d = new Data<>();

// 올바른 코드
Data<Integer> d = new Data<>();
```

> **오토박싱(Auto-boxing):** Java 5 이후, `Integer`와 `int`는 필요 시 자동으로 변환되므로 실사용에서 큰 차이는 없습니다.

---

### 문제 45. String 클래스의 메모리 할당

**Q. 보기의 내용이 밑줄 부분에 들어간다고 할 때, 결과가 다른 하나는 무엇인가?**

```java
String str1 = new String("Java");
String str2 = str1;
String str3 = new String("Java");
System.out.println( _________ );
```

① `str1 == str2`
② `str2 == str3`
③ `str1.equals(str2)`
④ `str2.equals(str3)`

**정답: ②**

> **`==` vs `equals()` 비교**

| 연산자/메서드 | 비교 대상 |
|---|---|
| `==` | 객체의 **메모리 주소(참조값)** |
| `.equals()` | 객체의 **내용(값)** |

```
Heap 메모리:
  str1 ──→ [Java] (Object A)
  str2 ──→ [Java] (Object A)  ← str1과 같은 주소
  str3 ──→ [Java] (Object B)  ← new로 새로 생성된 별개 객체
```

| 수식 | 결과 | 이유 |
|---|---|---|
| `str1 == str2` | `true` | 같은 객체 A 참조 |
| `str2 == str3` | **`false`** | A와 B는 서로 다른 객체 |
| `str1.equals(str2)` | `true` | 내용 "Java" 동일 |
| `str2.equals(str3)` | `true` | 내용 "Java" 동일 |

> **참고 — 문자열 리터럴 풀(String Pool)**
> `String s = "Java";`처럼 리터럴로 생성하면 JVM이 **String Pool**에서 동일 값을 재사용합니다.
> 반면 `new String("Java")`는 항상 Heap에 **새 객체**를 생성합니다.

---

### 문제 46. String vs StringBuffer

**Q. String과 StringBuffer 클래스에 관한 설명이다. 잘못된 것은?**

① String 클래스는 문자열의 비교, 검색, 추출 메소드를 제공한다.
② 문자열을 빈번하게 변경하는 프로그램에서는 String 클래스를 사용하는 것이 좋다.
③ StringBuffer 클래스는 문자열의 삽입, 삭제, 대체 메소드를 제공한다.
④ StringBuffer 객체는 내부적으로 문자열 저장을 위한 버퍼를 가진다.

**정답: ②**

> **왜 틀렸는가?** `String`은 불변(Immutable) 객체이므로, 변경 연산 시마다 새 객체가 생성되어 메모리 낭비와 성능 저하가 발생합니다.

| 클래스 | 특징 | 문자열 변경 시 | 적합한 상황 |
|---|---|---|---|
| `String` | 불변(Immutable) | 새 객체 생성 | 변경이 거의 없는 경우 |
| `StringBuffer` | 가변(Mutable), thread-safe | 내부 버퍼 수정 | 변경이 빈번한 경우 (멀티스레드) |
| `StringBuilder` | 가변(Mutable), non thread-safe | 내부 버퍼 수정 | 변경이 빈번한 경우 (단일스레드, 더 빠름) |

> `StringBuilder`는 Java 5에서 추가된 `StringBuffer`의 단일 스레드용 버전으로, 동기화 오버헤드가 없어 더 빠릅니다.

---

### 문제 47~48. I/O 및 NIO

**Q47. 파일을 데이터 소스로 하여 바이트 단위 입력을 수행할 때 필요한 클래스는 무엇인가?**

① FileReader
② FileInputStream
③ File
④ Path

**정답: ②**

> **Java I/O 스트림 분류**

| 분류 | 클래스 계열 | 대상 | 예시 |
|---|---|---|---|
| 바이트 스트림 | `InputStream` / `OutputStream` | 모든 파일 (이미지, 동영상 등) | `FileInputStream`, `FileOutputStream` |
| 문자 스트림 | `Reader` / `Writer` | 텍스트 파일 전용 | `FileReader`, `FileWriter` |

**Q48. 아래 프로그램 조각에서 명시적으로 나타나 있지 않은 내용은 무엇인가?**

```java
String data[];
FileChannel fileChannel;
Charset charset = Charset.defaultCharset();
ByteBuffer buffer;
int byteCount = 0;
for (int i = 0; i < data.length; i++) {
    buffer = charset.encode(data[i]);
    byteCount = fileChannel.write(buffer);
}
```

① charset에 지정된 문자 세트로 문자열을 인코딩한다.
② 인코딩된 문자열을 buffer에 저장한다.
③ buffer에 저장된 데이터를 파일에 기록한다.
④ 파일에 있는 데이터를 읽어 buffer에 기록한다.

**정답: ④**

이 코드는 문자열 배열 `data`를 지정된 캐릭터셋으로 **인코딩**하여 버퍼에 담고, `fileChannel.write()`로 파일에 **쓰는(기록하는)** 과정입니다.
파일에서 데이터를 **읽어오는(read)** 동작은 코드에 나타나 있지 않습니다.

---

### 문제 49~50. 컬렉션 프레임워크(Collections Framework)

**Q49. 수학에서 집합의 의미와 같이 자료의 순서는 의미가 없으며 자료의 중복을 허용하지 않는 자료를 관리하기 위한 컬렉션 인터페이스는 다음 중 무엇인가?**

① Set　② List　③ Queue　④ Map

**정답: ①**

**Q50. 컬렉션 인터페이스(또는 클래스)의 사용 예를 보여주는 다음 보기 중 잘못된 것은 무엇인가?**

① `Set<Integer> set = new HashSet<>();`
② `List<Integer> set = new ArrayList<Integer>();`
③ `Queue<Integer> set = new LinkedList<>();`
④ `Map<String> set = new HashMap<>();`

**정답: ④**

**오답 이유:** `Map`은 Key-Value 쌍으로 저장하므로 제네릭 타입 매개변수가 **2개** 필요합니다.

```java
// 컴파일 에러 — 타입 파라미터 1개
Map<String> set = new HashMap<>();

// 올바른 코드 — Key 타입, Value 타입 2개 명시
Map<String, Integer> map = new HashMap<>();
```

> **컬렉션 프레임워크 비교**

| 인터페이스 | 순서 | 중복 | 주요 구현 클래스 | 특징 |
|---|---|---|---|---|
| `List` | O | O | `ArrayList`, `LinkedList` | 인덱스로 접근 |
| `Set` | X | X | `HashSet`, `TreeSet` | 고유값 보장 |
| `Map` | X | Key: X / Value: O | `HashMap`, `TreeMap` | Key-Value 쌍 |

---

## 4. 스레드 (Thread) (문제 51~53)

### 문제 51~53. 스레드 제어 메서드

**Q51. Thread.yield()의 기능을 바르게 설명한 것은?**

① 현재 스레드의 우선 순위를 낮추어 이름을 교대로 출력시킨다.
② 현재 스레드가 잠시 CPU를 양보함으로써 이름을 교대로 출력시킨다.
③ 한 스레드가 이름을 10회 모두 출력시킨 후, 다음 스레드가 이름을 출력하게 한다.
④ 문자열 "finished"를 가장 마지막에 출력시킨다.

**정답: ②**

**Q52. mythread1.join()과 mythread2.join()의 기능을 바르게 설명한 것은?**

① 중단되었던 메인 스레드를 깨워 실행 가능한 상태로 만듦으로써 "finished"를 가장 처음에 출력시킨다.
② 두 스레드가 자발적으로 CPU를 양보함으로써 "finished"를 마지막에 출력시킨다.
③ 두 스레드가 종료될 때까지 기다린 후, 메인 스레드가 "finished"를 마지막에 출력시킨다.
④ 두 스레드가 공유하는 자원에의 배타적 접근을 보장한다.

**정답: ③**

**Q53. 예외의 전파를 위해 밑줄 친 부분에 들어가야 할 내용으로 적당한 것은?**

① throws
② extends
③ throws ArithmeticException
④ throws InterruptedException

**정답: ④**

`join()`, `sleep()`, `wait()` 등의 스레드 제어 메서드는 실행 중 인터럽트가 발생할 수 있으므로
반드시 `InterruptedException` 예외 처리를 해야 합니다.

> **스레드 제어 메서드 요약**

| 메서드 | 설명 | 예외 처리 필요 |
|---|---|---|
| `yield()` | 현재 스레드가 CPU를 같은 우선순위의 다른 스레드에게 양보 | 불필요 |
| `sleep(ms)` | 지정 시간(밀리초) 동안 실행 일시 정지 | `InterruptedException` |
| `join()` | 대상 스레드가 종료될 때까지 현재 스레드를 대기 | `InterruptedException` |
| `interrupt()` | 대기 중인 스레드를 깨워 `InterruptedException` 발생 | 불필요 |
| `wait()` | 현재 스레드를 대기 상태로 전환 (notify로 깨움) | `InterruptedException` |

```java
// join() 예외 처리 방법 1 — try-catch
try {
    my_thread1.join();
} catch (InterruptedException e) {
    e.printStackTrace();
}

// join() 예외 처리 방법 2 — throws 선언
public static void main(String[] args) throws InterruptedException {
    my_thread1.join();
}
```

---

## 5. GUI 프로그래밍 AWT/Swing (문제 54~58)

### 문제 54~56. AWT 컴포넌트와 레이아웃

**Q54. 위 그림이 보여주는 AWT 컨트롤 클래스는 무엇인가?**

> 📷 **[54번 문제 그림 필요]**

① Button　② Canvas　③ Choices　④ List

**정답: ④**

여러 항목 중 하나 또는 여러 개를 선택할 수 있는 스크롤 가능한 목록 상자입니다.

> **주요 AWT 컴포넌트 비교**

| 클래스 | 설명 |
|---|---|
| `Button` | 클릭 가능한 버튼 |
| `TextField` | 단일 줄 텍스트 입력 |
| `TextArea` | 다중 줄 텍스트 입력 |
| `Checkbox` | 체크박스 (다중 선택 가능) |
| `Choice` | 드롭다운 선택 목록 |
| `List` | 스크롤 가능한 목록 (단일/다중 선택) |

**Q55. 위 문제의 그림에서 나타나는 항목을 마우스로 선택(싱글 클릭)할 때와 더블 클릭할 때 발생하는 이벤트는 각각 무엇인가?**

> 📷 **[55번 문제 그림 필요]**

① ActionEvent, ItemEvent
② ItemEvent, ActionEvent
③ KeyEvent, ActionEvent
④ ItemEvent, WindowEvent

**정답: ②**

| 이벤트 | 발생 상황 | 리스너 |
|---|---|---|
| `ItemEvent` | 항목 **싱글 클릭** (선택/해제 상태 변화) | `ItemListener` |
| `ActionEvent` | 항목 **더블 클릭** (실행 액션) | `ActionListener` |

**Q56. 다음 그림을 보고 판단할 때, 프로그램에서 사용된 배치관리자는 무엇이라 생각하는가?**

> 📷 **[56번 문제 그림 필요]**

① GridLayout　② FlowLayout　③ BorderLayout　④ ButtonAreaLayout

**정답: ①**

버튼과 텍스트 영역이 바둑판처럼 일정한 크기의 격자(Grid) 형태로 배치되어 있습니다.

> **주요 레이아웃 관리자 비교**

| 레이아웃 | 배치 방식 | 특징 |
|---|---|---|
| `FlowLayout` | 좌→우, 줄 바꿈 | 기본 레이아웃, 컴포넌트 크기 유지 |
| `BorderLayout` | 동/서/남/북/중앙 5구역 | `JFrame` 기본 레이아웃 |
| `GridLayout` | 행×열 격자 | 모든 셀 크기 동일 |
| `GridBagLayout` | 격자 기반 유연 배치 | 세밀한 제어 가능, 복잡함 |
| `null` | 절대 좌표 | `setBounds()` 직접 지정 |

---

### 문제 57~58. 이벤트 리스너와 어댑터

> 📷 **[57~58번 문제 그림 필요]**

```java
class MyListener ㄱ {           // (ㄱ) — 57번
    public void windowClosing(WindowEvent ev) { System.exit(0); }
}
// ...
this. ㄴ ;                      // (ㄴ) — 58번 이벤트 리스너 등록
```

**Q57. 프레임 윈도우 우측 모서리에 있는 버튼 ⊠을 눌렀을 때 윈도우를 종료시키려면 먼저 해당 리스너(WindowListener) 인터페이스를 구현하는 클래스가 필요하다. 밑줄 친 ㄱ에 들어갈 내용으로 적당한 것은?**

① implements WindowListener
② implements WindowAdapter
③ extends WindowListener
④ extends WindowAdapter

**정답: ④**

> **왜 `implements WindowListener` 대신 `extends WindowAdapter`를 쓰는가?**
> `WindowListener` 인터페이스는 7개의 추상 메서드를 모두 구현해야 합니다.
> `WindowAdapter`는 이 7개를 모두 **빈 메서드로 미리 구현**해 놓은 어댑터 클래스로,
> 필요한 메서드만 재정의할 수 있어 코드가 간결해집니다.

```java
// WindowListener 직접 구현 — 7개 메서드 모두 작성 필요
class MyListener implements WindowListener {
    public void windowOpened(WindowEvent e) {}
    public void windowClosing(WindowEvent e) { System.exit(0); }
    public void windowClosed(WindowEvent e) {}
    public void windowIconified(WindowEvent e) {}
    public void windowDeiconified(WindowEvent e) {}
    public void windowActivated(WindowEvent e) {}
    public void windowDeactivated(WindowEvent e) {}
}

// WindowAdapter 상속 — 필요한 것만 재정의
class MyListener extends WindowAdapter {
    public void windowClosing(WindowEvent e) { System.exit(0); }
}
```

**Q58. 이벤트 등록을 위해 밑줄 친 ㄴ에 들어갈 내용은?**

① `addWindowListener(new MyListener())`
② `addWindowListener(new MyFrame())`
③ `addWindowAdapter(new MyListener())`
④ `addWindowAdapter(new MyFrame())`

**정답: ①**

> **이벤트 리스너 등록 메서드 패턴**
> `add` + `이벤트이름` + `Listener`
> 예: `addWindowListener()`, `addActionListener()`, `addMouseListener()`

---

## 6. 데이터베이스 연동 JDBC (문제 59~60)

### 문제 59~60. JDBC 프로그래밍 순서와 ResultSet

```java
// 1.
conn = DriverManager.getConnection("jdbc:mysql://localhost/my_db", "root", "admin");
// 2.
stmt = conn.createStatement();
// 3.
rs = stmt.executeQuery("SELECT * FROM book");
```

**Q59. 위에서 굵은 글씨로 나타난 3개 문장의 의미를 순서대로 설명한 것은?**

① Connection 객체 생성, Statement 객체 생성, DBMS와 연결
② DBMS와 연결, SQL 질의 실행, SQL 결과 처리
③ DBMS와 연결, Statement 객체 생성, SQL 질의 실행
④ DBMS와 연결 종료, Statement 객체 생성, SQL 질의 실행

**정답: ③**

> **JDBC 전체 실행 순서**

```
1. Driver 로드        Class.forName("com.mysql.cj.jdbc.Driver")
         ↓
2. Connection 연결    DriverManager.getConnection(url, user, pw)
         ↓
3. Statement 생성     conn.createStatement()
                      conn.prepareStatement(sql)  ← SQL 인젝션 방지 권장
         ↓
4. Query 실행         stmt.executeQuery(sql)    → ResultSet 반환 (SELECT)
                      stmt.executeUpdate(sql)   → int 반환 (INSERT/UPDATE/DELETE)
         ↓
5. ResultSet 처리     while (rs.next()) { rs.getString("컬럼명"); }
         ↓
6. 자원 해제          rs.close() → stmt.close() → conn.close()
```

**Q60. 마지막 문장에서 executeQuery()는 질의의 결과를 의미하는 테이블을 리턴한다. 리턴되는 객체의 유형은 무엇인가?**

① ResultSet　② ResultTable　③ Statement　④ StatementTable

**정답: ①**

> **주요 메서드 비교**

| 메서드 | 사용 SQL | 반환 타입 | 설명 |
|---|---|---|---|
| `executeQuery()` | `SELECT` | `ResultSet` | 조회 결과 집합 |
| `executeUpdate()` | `INSERT`, `UPDATE`, `DELETE` | `int` | 영향 받은 행 수 |
| `execute()` | 모든 SQL | `boolean` | `true`이면 `ResultSet` 존재 |

> **`PreparedStatement` 권장 이유**
> `Statement`는 SQL 문자열을 직접 조합하므로 **SQL 인젝션** 공격에 취약합니다.
> `PreparedStatement`는 파라미터를 `?`로 바인딩하여 보안성과 재사용성이 높습니다.

---

*끝*
