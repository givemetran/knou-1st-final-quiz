# 8강: java.lang 패키지 (교재 7장)

## 목차

1. [java.lang 패키지 개요](#1-javalang-패키지-개요)
2. [Object 클래스](#2-object-클래스)
3. [String 클래스](#3-string-클래스)
4. [StringBuffer / StringBuilder 클래스](#4-stringbuffer--stringbuilder-클래스)
5. [포장(Wrapper) 클래스](#5-포장wrapper-클래스)
6. [System 클래스](#6-system-클래스)

---

## 1. java.lang 패키지 개요

- 자바 프로그래밍에 필요한 **가장 기본적인 클래스**들을 모아둔 패키지
- **`import` 문 없이** 자동으로 임포트됨 (다른 패키지와의 핵심 차이점)

**주요 클래스 목록**

| 분류 | 클래스 |
|------|--------|
| 최상위 | `Object` |
| 문자열 | `String`, `StringBuffer` |
| 프로세스/스레드 | `Process`, `Thread` |
| 예외/에러 | `Exception`, `Throwable`, `Error` |
| 시스템/수학 | `System`, `Package`, `Class`, `Math` |
| 포장 클래스 | `Number`, `Integer`, `Double`, `Character`, `Boolean` 등 |

---

## 2. Object 클래스

> **모든 자바 클래스의 최상위 부모(루트) 클래스**  
> 모든 클래스는 자동으로 `Object`를 상속받음 (명시 여부 무관)

### 주요 메소드

| 메소드 | 설명 |
|--------|------|
| `public String toString()` | 객체를 문자열로 변환하여 반환 (`클래스이름@16진수해시코드` 형태) |
| `public boolean equals(Object obj)` | 두 객체의 **참조값(메모리 주소)**을 비교 |
| `protected Object clone()` | 객체를 복제하여 반환 |
| `public int hashCode()` | 객체를 식별하는 정수값 반환 |
| `public Class getClass()` | 현재 객체의 클래스 정보를 담은 `Class` 객체 반환 |

### 2-1. toString()

- 기본 반환 형태: `클래스이름@16진수해시코드`
- `System.out.print()`, 문자열 `+` 연산 시 자동으로 호출됨
- **재정의(Override) 가능** → `String`, `Integer` 등은 이미 재정의되어 실제 값을 반환

```java
class MyClass1 { }  // toString() 재정의 안 함
class MyClass2 extends Object {
    public String toString() {
        return "This MyClass2 class";  // 재정의
    }
}

MyClass1 my1 = new MyClass1();
MyClass2 my2 = new MyClass2();
System.out.println(my1);  // MyClass1@3d012ddd
System.out.println(my2);  // This MyClass2 class
```

### 2-2. equals()

- **기본 동작**: `obj1.equals(obj2)` == `obj1 == obj2` (참조값 비교)
- `String`, `Integer` 등에서는 **내용(값)을 비교**하도록 재정의되어 있음
    - 단, 타입이 다르면 `false` (예: `Integer` vs `Short`)

```java
Integer x = Integer.valueOf(5);
Integer y = Integer.valueOf(10);
Integer a = 5;
Short   b = 5;

x.equals(y)  // false (값이 다름)
x.equals(a)  // true  (값이 같음)
x.equals(b)  // false (타입이 다름 - Integer vs Short)
x == y       // false (다른 객체)
x == a       // true  (자동 박싱 캐싱 범위 내)
// x == b    // 컴파일 오류 (타입 불일치)
```

!!! warning "== vs equals() 핵심 구분"
    - `==` : 두 객체의 **주소(참조값)**가 동일한지 비교
    - `.equals()` : **내용(값)**이 동일한지 비교 (단, 재정의된 클래스에 한함)
    - 직접 만든 클래스(예: `Student`)는 `equals()`를 재정의하지 않으면 `==`과 동일하게 주소 비교

### 2-3. clone()

- 객체를 복제하여 반환
- **반드시 `implements Cloneable`을 선언**한 클래스에서만 호출 가능
    - 미구현 시 `CloneNotSupportedException` 발생
- 복제된 객체는 원본과 **다른 메모리 주소**를 가짐 (독립적 객체)

```java
class Box implements Cloneable {
    private int width, height;
    public Box(int w, int h) { width = w; height = h; }
    public Object clone() {
        try { return super.clone(); }
        catch (CloneNotSupportedException e) { return null; }
    }
}

Box b1 = new Box(20, 30);
Box b2 = (Box) b1.clone();
// b1과 b2는 내용은 같지만 서로 다른 객체 (다른 해시코드)
```

### 2-4. getClass()

- 현재 객체의 **클래스 정보를 담은 `Class` 객체**를 반환
- `Class` 객체를 통해 클래스 이름, 슈퍼클래스, 필드/메소드 목록 조회 가능

```java
Box box = new Box(20, 30);
Class c = box.getClass();
System.out.println(c.getName());                // Box
System.out.println(c.getSuperclass().getName()); // java.lang.Object
// c.getDeclaredFields()  → 필드 목록
// c.getDeclaredMethods() → 메소드 목록
```

---

## 3. String 클래스

> **Immutable(불변) 상수 객체** — 한 번 생성되면 내용 변경 불가

### 3-1. 생성 방법

```java
String s1 = new String("Java");  // 객체 생성 (매번 새 객체)
String s2 = "Java";              // 리터럴 대입 (String Pool 공유)
```

- **같은 리터럴은 1개만 생성되어 공유됨** (메모리 효율)
- `new String()`은 매번 새로운 객체를 힙에 생성

### 3-2. 불변성(Immutability) — ⚠️ 시험 핵심

- 변환 메소드를 호출해도 **원본은 절대 변하지 않음**
- 반드시 반환값을 다시 변수에 대입해야 함

```java
String s = new String("Jovo");
s.replace('o', 'a');   // "Java"를 반환하지만 s에 저장 안 함
s.concat("Exam");      // "JovoExam"을 반환하지만 s에 저장 안 함
System.out.println(s); // "Jovo" ← 원본 그대로!

// 올바른 사용:
s = s.replace('o', 'a');  // s = "Java"
```

### 3-3. 비교 메소드

| 메소드 | 설명 |
|--------|------|
| `int compareTo(String anotherString)` | 같으면 0, 다르면 0이 아닌 정수 반환 |
| `int compareToIgnoreCase(String anotherString)` | 대소문자 무시하고 비교 |
| `boolean equals(Object anObject)` | 내용이 같으면 `true` |
| `boolean equalsIgnoreCase(String anotherString)` | 대소문자 무시하고 내용 비교 |

### 3-4. 검색 메소드

| 메소드 | 설명 |
|--------|------|
| `int indexOf(String str)` | 처음 등장하는 위치(인덱스) 반환, 없으면 `-1` |
| `int indexOf(String str, int fromIndex)` | `fromIndex`부터 탐색 |
| `int lastIndexOf(String str)` | 뒤에서부터 탐색 |

```java
"hamburger".indexOf("urge")  // 4
```

### 3-5. 추출 메소드

| 메소드 | 설명 |
|--------|------|
| `char charAt(int index)` | index 위치의 문자 반환 |
| `String substring(int beginIndex)` | beginIndex부터 끝까지 반환 |
| `String substring(int beginIndex, int endIndex)` | beginIndex ~ (endIndex-1)까지 반환 |

```java
"hamburger".substring(3)     // "burger"
"hamburger".substring(4, 8)  // "urge"
```

### 3-6. 변환 메소드

> 모든 변환 메소드는 **새로운 객체를 반환**하며 원본 변경 없음

| 메소드 | 설명 |
|--------|------|
| `String replace(char oldChar, char newChar)` | 문자 교체 후 반환 |
| `String trim()` | 앞뒤 공백(whitespace) 제거 후 반환 |
| `String toUpperCase()` | 대문자로 변환 후 반환 |
| `String toLowerCase()` | 소문자로 변환 후 반환 |
| `String concat(String str)` | 두 문자열 연결 후 반환 |

### 3-7. 기타 메소드

| 메소드 | 설명 |
|--------|------|
| `boolean startsWith(String prefix)` | 특정 문자열로 시작하면 `true` |
| `boolean endsWith(String suffix)` | 특정 문자열로 끝나면 `true` |
| `char[] toCharArray()` | 문자 배열로 변환하여 반환 |
| `static String valueOf(...)` | 다른 자료형을 문자열로 변환 |

```java
String.valueOf(123)    // "123"
String.valueOf(5 > 3)  // "true"
String.valueOf(3.0)    // "3.0"
String.valueOf('c')    // "c"
// int[]는 주소값 출력, char[]는 실제 문자 출력
```

---

## 4. StringBuffer / StringBuilder 클래스

> **Mutable(가변)** — 객체 생성 이후에도 내용 변경 가능  
> 내부적으로 **크기가 조절되는 버퍼(배열)**를 사용

### 4-1. String vs StringBuffer 비교

| 구분 | String | StringBuffer | StringBuilder |
|------|--------|--------------|---------------|
| 변경 가능 여부 | ❌ Immutable | ✅ Mutable | ✅ Mutable |
| 스레드 안전(Thread-safe) | ✅ | ✅ (동기화 지원) | ❌ (동기화 미지원) |
| 속도 | 변경 시 느림 | 중간 | 가장 빠름 |
| 주 사용 용도 | 변경 없는 문자열 | 멀티스레드 환경 | 단일스레드 환경 |

### 4-2. StringBuffer 생성자

| 생성자 | 초기 버퍼 크기 |
|--------|----------------|
| `StringBuffer()` | 16 |
| `StringBuffer(int length)` | `length` |
| `StringBuffer(String str)` | `str.length() + 16` |

### 4-3. 주요 메소드

| 메소드 | 설명 |
|--------|------|
| `int capacity()` | 버퍼의 크기(용량) 반환 |
| `int length()` | 현재 문자열의 길이 반환 |
| `char charAt(int index)` | index 위치의 문자 반환 |
| `int indexOf(String str)` | str이 시작하는 첫 위치 반환 |
| `String substring(int start, int end)` | start ~ (end-1)의 문자열 반환 |
| `StringBuffer append(char c)` | 문자 추가 후 자신을 반환 |
| `StringBuffer delete(int start, int end)` | start ~ (end-1) 문자열 삭제 |
| `StringBuffer insert(int offset, String s)` | offset 위치에 s 삽입 |
| `StringBuffer replace(int start, int end, String s)` | start ~ (end-1)을 s로 교체 |
| `StringBuffer reverse()` | 문자열을 역순으로 변경 |

```java
StringBuffer s1 = new StringBuffer("start");
s1.capacity()     // 21 (5 + 16)
s1.length()       // 5
s1.append("le")   // "startle" (s1 자체가 변경됨)
```

### 4-4. String 사용 시 메모리 낭비 문제

```java
// 나쁜 예: 루프마다 새로운 String 객체 1000개 생성 → 쓰레기 객체 범람
String str = new String();
for (int i = 0; i < 1000; i++)
    str = str + "abcde";  // 매번 새 객체 생성!

// 좋은 예: StringBuffer는 동일 객체에 누적 → 메모리 효율 극대화
StringBuffer sb = new StringBuffer();
for (int i = 0; i < 1000; i++)
    sb.append("abcde");
```

!!! tip "성능 비교 (10,000회 반복 실험 결과)"
    - `String` 연산: **127.4 ms**
    - `StringBuffer.append()`: **1.55 ms**
    - `StringBuilder.append()`: **1.05 ms**
    
    → 반복 문자열 연산에는 반드시 `StringBuffer` 또는 `StringBuilder` 사용!

---

## 5. 포장(Wrapper) 클래스

> **기본형(primitive type)을 참조형(객체)으로 다룰 때** 사용

### 5-1. 기본형 ↔ 포장 클래스 대응표

| 기본형 | 포장 클래스 |
|--------|------------|
| `byte` | `Byte` |
| `short` | `Short` |
| `int` | `Integer` |
| `long` | `Long` |
| `float` | `Float` |
| `double` | `Double` |
| `char` | `Character` |
| `boolean` | `Boolean` |

### 5-2. 사용 목적

- 메소드의 인자로 **객체가 필요**할 때
- `Number`의 자식 클래스가 제공하는 **상수 사용** 시 (예: `Integer.MIN_VALUE`, `Integer.MAX_VALUE`)
- 클래스가 제공하는 **다양한 유틸리티 메소드** 사용 시

### 5-3. 박싱(Boxing) & 언박싱(Unboxing)

**박싱**: 기본형 → 포장 객체 변환

```java
Double radius = new Double(2.59);          // 옛날 방식 (deprecated)
Double radius = Double.valueOf(10.4);      // valueOf() 사용
Double radius = 2.59;                      // 자동 박싱 (Auto-boxing)
```

**언박싱**: 포장 객체 → 기본형 변환

```java
double r = radius.doubleValue();           // 명시적 언박싱
double r = radius;                         // 자동 언박싱 (Auto-unboxing)
System.out.println(Integer.valueOf(3) % 2); // 자동 언박싱 후 연산
```

### 5-4. Number 클래스 (포장 클래스의 추상 부모)

`Byte`, `Short`, `Integer`, `Long`, `Float`, `Double`의 공통 추상 부모 클래스

| 메소드 (Double 예시) | 설명 |
|---------------------|------|
| `double doubleValue()` | 객체 → `double` (언박싱) |
| `String toString()` | 객체 → `String` |
| `static Double valueOf(double)` | `double` → 객체 (박싱) |
| `static String toString(double)` | `double` → `String` |
| `static Double valueOf(String)` | `String` → 객체 |
| `static double parseDouble(String)` | `String` → `double` |
| `boolean equals(Object obj)` | 같은 타입이고 값이 같으면 `true` |

### 5-5. Integer 클래스 주요 메소드

| 메소드 | 설명 |
|--------|------|
| `static int parseInt(String s)` | `String` → `int` |
| `static String toString(int i)` | `int` → `String` |
| `static Integer valueOf(int i)` | `int` → `Integer` |
| `String toString()` | `Integer` → `String` |
| `static Integer valueOf(String s)` | `String` → `Integer` |

### 5-6. String ↔ 기본형 변환 정리

```java
// String → 정수
int n = Integer.parseInt("123");
long l = Long.parseLong("1234");

// 정수 → String
String s1 = Integer.toString(4);
String s2 = Long.toString(5L);
String s3 = String.valueOf(123);
```

---

## 6. System 클래스

> **Java 플랫폼 및 시스템 제어 기능 제공**  
> 모든 멤버가 `static` → 객체 생성(`new`) 없이 바로 사용

### 6-1. 주요 기능

- 표준 입출력 스트림 제공
- JVM/운영체제 속성 및 환경변수 제어
- 배열 복사, 시간 조회
- 프로그램 종료 등

### 6-2. 표준 입출력 필드

| 필드 | 타입 | 설명 |
|------|------|------|
| `System.in` | `InputStream` | 표준 입력 스트림 (키보드) |
| `System.out` | `PrintStream` | 표준 출력 스트림 (화면) |
| `System.err` | `PrintStream` | 표준 에러 출력 스트림 (화면) |

### 6-3. 키보드 입력 받기

**방법 1: `System.in.read()` — 1바이트씩 읽기**

```java
import java.io.*;
// ...
cInput = (char) System.in.read();  // 1바이트만 읽음
```

!!! warning "System.in.read()의 한계"
    `System.in.read()`는 1바이트만 읽으므로 **한글(2바이트 이상) 입력 불가**

**방법 2: `BufferedReader` — 한 줄 전체 읽기 (권장)**

```java
import java.io.*;

InputStreamReader isr = new InputStreamReader(System.in);
BufferedReader is = new BufferedReader(isr);

System.out.print("Input a number: ");
String line = is.readLine();           // 한 줄 전체 읽기
int nValue = Integer.parseInt(line);   // String → int 변환
is.close();
```

---

## ✅ 시험 출제 포인트 정리

### 핵심 암기 1: String 불변성 (Immutability)

```java
String s = new String("Jovo");
s.replace('o','a');   // 반환값 버림 → s는 여전히 "Jovo"
s.concat("Exam");     // 반환값 버림 → s는 여전히 "Jovo"
System.out.println(s); // ① Jovo  ← 정답!
```

### 핵심 암기 2: == vs equals()

| 비교 방법 | 비교 대상 |
|-----------|-----------|
| `==` | 참조값(메모리 주소) |
| `.equals()` | 내용(값) — 단, 해당 클래스가 재정의한 경우 |

### 핵심 암기 3: String vs StringBuffer 선택

- 문자열 **변경이 없거나 드물다** → `String`
- **루프 등 반복적 변경** → `StringBuffer` 또는 `StringBuilder`

### 핵심 암기 4: 형변환 메소드

| 변환 방향 | 메소드 |
|-----------|--------|
| `String` → `int` | `Integer.parseInt("123")` |
| `String` → `double` | `Double.parseDouble("3.14")` |
| `int` → `String` | `String.valueOf(123)` 또는 `Integer.toString(123)` |

### 핵심 암기 5: System 클래스 오답 주의

- 표준 입출력 필드(`in`, `out`, `err`)를 제공하는 것은 **`System` 클래스** (String 클래스 ❌)

---

## 📝 기출 퀴즈

**Q1.** 다음 프로그램의 출력 결과는?

```java
public class Main {
    public static void main(String args[]) {
        String s = new String("Jovo");
        s.replace('o','a');
        s.concat("Exam");
        System.out.println(s);
    }
}
```

① Jovo　② Java　③ JovoExam　④ JavaExam

??? success "정답 및 해설"
    **정답: ① Jovo**
    
    `String`은 **불변(Immutable)** 객체이므로 `replace()`, `concat()` 모두 새 객체를 반환할 뿐, 원본 `s`는 변경되지 않는다.  
    반환값을 `s = s.replace(...)`처럼 다시 대입해야만 변수가 바뀐다.

---

**Q2.** Object 클래스와 String 클래스에 대한 설명으로 **잘못된 것**은?

① 모든 클래스는 묵시적으로 Object 클래스를 상속받는다.  
② Object 클래스에 `toString()`과 `equals()` 메소드가 정의되어 있다.  
③ String 클래스에 `toString()`과 `equals()` 메소드가 재정의되어 있다.  
④ String 클래스는 표준 입출력 스트림을 위한 `static` 필드를 제공한다.  

??? success "정답 및 해설"
    **정답: ④**
    
    표준 입출력 스트림(`in`, `out`, `err`)을 위한 `static` 필드를 제공하는 것은 **`System` 클래스**이지, `String` 클래스가 아니다.  
    ①②③은 모두 맞는 설명이다.
