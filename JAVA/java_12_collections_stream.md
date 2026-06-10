# 12강 컬렉션과 스트림 (교재 11장)

## 1. forEach() 메소드 — 외부 반복 vs 내부 반복

컬렉션이나 배열의 원소를 다루는 방식의 차이.

| 구분 | 외부 반복 (External Iteration) | 내부 반복 (Internal Iteration) |
|:---|:---|:---|
| **개념** | 반복 처리를 **프로그래머가 명시적으로 제어** | 반복 처리를 **데이터 구조 내부에서 처리** |
| **사용 문법** | `for`, 향상된 `for`, `while`, `Iterator` | 스트림 API, `forEach()` 메소드 |
| **특징** | 코드가 길고 병렬 처리가 복잡함 | 코드 간결, 가독성 좋음, **병렬 처리 및 성능 최적화에 유리** |

```java
List<String> names = Arrays.asList("Kim", "Lee", "Park");

// 외부 반복 (for-each)
for (String name : names) {
    System.out.println(name);
}

// 외부 반복 (Iterator)
Iterator<String> iterator = names.listIterator();
while (iterator.hasNext()) {
    System.out.println(iterator.next());
}

// 내부 반복 (forEach + 람다식)
// forEach()는 함수형 인터페이스 Consumer 객체를 인자로 받음
names.forEach(item -> System.out.println("내부 반복: " + item));
```

---

## 2. 스트림 (Stream)

### 2.1 정의

컬렉션이나 배열 같은 **데이터 소스로부터 만들어지는 원소의 시퀀스**를 표현하며, 간결하고 효율적인 처리 방법을 제공하는 인터페이스.

- 내부 반복과 함수형 프로그래밍 방식 지원
- 멀티코어 CPU를 활용한 **병렬 처리** 지원
- 관련 클래스와 인터페이스는 `java.util.stream` 패키지에 위치
- 다양한 집합체 연산 지원: `filter()`, `map()`, `sorted()`, `count()`, `collect()`, `anyMatch()` 등

### 2.2 스트림의 특성

| 특성 | 설명 |
|:---|:---|
| **원본 데이터 불변** | 스트림 연산은 원본을 변경하지 않고, 필요하면 새로운 스트림을 생성 |
| **일회용** | 종료 연산 수행 후 해당 스트림은 재사용 불가 |
| **파이프라인 연결** | 중간 연산을 메소드 체이닝으로 연속 연결 가능 |
| **지연 평가 (Lazy Evaluation)** | 종료 연산이 호출될 때까지 중간 연산은 실제로 실행되지 않음 |

### 2.3 스트림 인터페이스 계층 구조

`java.util.stream` 패키지의 구성:

```
BaseStream
├── Stream<T>      ← 객체 원소 스트림 (제네릭)
├── IntStream      ← int 원소 스트림
├── LongStream     ← long 원소 스트림
└── DoubleStream   ← double 원소 스트림
```

### 2.4 데이터 소스별 스트림 생성

| 데이터 소스 | 생성 방법 | 예시 |
|:---|:---|:---|
| **숫자 범위** | `IntStream.range()` / `rangeClosed()` | `IntStream.rangeClosed(1, 100)` |
| **배열** | `Arrays.stream(배열)` | `Arrays.stream(intArray)` |
| **파일** | `Files.lines(Path)` | `Files.lines(Paths.get("data.txt"))` |
| **Collection (List, Set)** | `컬렉션.stream()` / `.parallelStream()` | `list.stream()` |
| **Map (HashMap)** | `entrySet()`으로 Set 변환 후 `.stream()` | `map.entrySet().stream()` |

!!! warning "배열 스트림 생성 주의"
    배열은 `배열.stream()` 불가. 반드시 `Arrays.stream(배열)` 사용.  
    `배열.stream()`은 List, Set 같은 **Collection 객체**에서만 사용 가능.

#### 숫자와 스트림 예시

```java
// range: 끝값 미포함 / rangeClosed: 끝값 포함
System.out.println(IntStream.rangeClosed(1, 100).sum());             // 5050
System.out.println(IntStream.rangeClosed(1, 100).average().getAsDouble()); // 50.5
System.out.println(IntStream.rangeClosed(1, 100).min().getAsInt());  // 1
System.out.println(IntStream.rangeClosed(1, 100).max().getAsInt());  // 100
```

#### 배열과 스트림 예시

```java
// String 배열 → Stream<String>
String[] strArray = { "홍길동", "이순신", "김유신" };
Stream<String> strStream = Arrays.stream(strArray);
strStream.forEach(item -> System.out.println(item));

// int 배열 → IntStream
int[] intArray = { 1, 2, 3 };
IntStream intStream = Arrays.stream(intArray);
intStream.forEach(item -> System.out.println(item));
```

#### 파일과 스트림 예시

```java
// 텍스트 파일 → 행 단위 문자열 스트림
Path path = Paths.get("c:\\data\\data.txt");
Stream<String> fileStream = Files.lines(path);
fileStream.forEach(line -> System.out.println(line));
fileStream.close();
```

#### 컬렉션(HashSet)과 병렬 스트림 예시

```java
Set<Integer> set = new HashSet<>();
for (int i = 0; i < 10; i++) { set.add(i); }

// 일반 스트림: 순서 보장
set.stream().forEach(item -> System.out.println(item));

// 병렬 스트림: ForkJoinPool 사용, 출력 순서 불규칙
set.parallelStream().forEach(item ->
    System.out.println(item + "(" + Thread.currentThread().getName() + ")"));
```

!!! note "병렬 스트림 주의"
    `parallelStream()`은 멀티 코어를 활용해 ForkJoinPool로 분할 처리하므로, `forEach()` 출력 순서를 예측할 수 없음.

---

## 3. 스트림 파이프라인

### 3.1 개념

컬렉션/배열/파일로부터 생성된 스트림에 처리를 수행하고 새로운 스트림이 만들어지며, 이 과정을 계속 연결하는 것.

```
컬렉션/배열 → [원본 스트림] → [중간 스트림1(필터링)] → [중간 스트림2(매핑)] → [중간 스트림3(소팅)] → [최종결과(집계값)]
               스트림 생성           중간처리                                                          최종처리
```

### 3.2 중간 연산 vs 종료 연산

| 구분 | 특징 | 주요 메소드 |
|:---|:---|:---|
| **중간 연산** (Intermediate) | 새로운 스트림 반환, 체이닝 가능, **지연 평가** | `filter()`, `map()`, `flatMap()`, `sorted()`, `distinct()`, `peek()` |
| **종료 연산** (Terminal) | 파이프라인 마지막에 **한 번만** 수행, 스트림 소비 | `forEach()`, `count()`, `sum()`, `average()`, `min()`, `max()`, `collect()`, `anyMatch()`, `allMatch()`, `noneMatch()`, `reduce()` |

### 3.3 메소드 체이닝 예시

```java
List<String> words = Arrays.asList("apple", "banana", "cherry", "Avocado");

// 파이프라인: 대문자 변환 → 'A'로 시작하는 것만 필터 → 개수 세기
long count = words.stream()        // 원본 스트림
    .map(String::toUpperCase)      // 중간 연산
    .filter(word -> word.startsWith("A")) // 중간 연산
    .count();                      // 종료 연산
System.out.println(count);         // 2

// 변수 없이 메소드 체이닝으로 간결하게
double avg = books.stream()
    .mapToInt(book -> book.getPrice())
    .average().getAsDouble();
```

---

## 4. 중간 연산

### 4.1 필터링

컬렉션 원소 중에서 **중복을 제거하거나 특정 조건을 만족하는 원소만 추출**하여 새로운 스트림을 생성.

| 메소드 | 역할 | 인자 타입 |
|:---|:---|:---|
| `distinct()` | 중복 제거 | (없음) |
| `filter()` | 조건 기반 필터링 | `Predicate` (true/false 반환 람다식) |

!!! warning "distinct()와 객체 중복 판단"
    원소가 객체인 경우, `hashCode()` 반환값이 같고 `equals()`가 `true`일 때 중복으로 판단.  
    따라서 커스텀 클래스에 `distinct()`를 사용하려면 **`hashCode()`와 `equals()`를 반드시 재정의**해야 함.

```java
// distinct() — 중복 제거 (Book 클래스에 hashCode/equals 재정의 필요)
books.stream()
    .distinct()
    .forEach(book -> System.out.println(book));

// filter() — 조건 필터링 (여러 filter 체이닝 가능)
String[] strArray = {"ABC", "BCD", "AFE", "CDE", "ABZ", "ACCZ"};
List<String> strList = Arrays.asList(strArray);

// 방법 1: filter 여러 번 체이닝
strList.stream()
    .filter(item -> item.startsWith("A"))
    .filter(item -> item.endsWith("Z"))
    .filter(item -> item.length() > 3)
    .forEach(item -> System.out.println(item)); // ACCZ

// 방법 2: & 연산자로 하나의 filter에 합치기
strList.stream()
    .filter(item -> item.startsWith("A") & item.endsWith("Z") & item.length() > 3)
    .forEach(item -> System.out.println(item)); // ACCZ
```

### 4.2 매핑

원소들을 **다른 원소로 변환**하여 새로운 스트림을 생성.

| 메소드 | 설명 |
|:---|:---|
| `map()` | 원소에 함수(람다식) 적용 → 같은 타입 또는 다른 타입 `Stream<T>` 반환 |
| `mapToInt()` | 함수 적용 후 `IntStream`으로 변환 |
| `mapToObj()` | `IntStream` 등의 기본형 스트림 → `Stream<T>`(객체 스트림)으로 변환 |
| `flatMap()` | 하나의 원소를 여러 원소로 펼쳐서 하나의 스트림으로 합침 |
| `flatMapToInt()` | `flatMap()` + `IntStream` 변환 |
| `asDoubleStream()` | `IntStream` → `DoubleStream` 변환 |
| `boxed()` | `IntStream`의 기본형 int → 포장형 `Integer`로 변환, `Stream<Integer>` 반환 |

```java
// String 배열 → IntStream (문자열을 정수로 변환)
String[] strNums = {"10", "20", "30"};
Arrays.stream(strNums)
    .mapToInt(item -> Integer.parseInt(item))
    .forEach(item -> System.out.println(item)); // 10, 20, 30

// int 배열 → Stream<String> (정수를 문자열로 변환)
int[] numbers = {10, 20, 30};
Arrays.stream(numbers)
    .mapToObj(item -> String.valueOf(item))
    .forEach(item -> System.out.println(item + "(" + item.length() +")")); // 10(2), 20(2), 30(2)

// flatMap() — 문장을 단어 단위로 펼치기
Arrays.asList("Hello world, this is java", "Welcome to java world")
    .stream()
    .flatMap(sentence -> Arrays.stream(sentence.split(" ")))
    .forEach(word -> System.out.println(word));
// Hello / world, / this / is / java / Welcome / to / java / world
```

!!! note "flatMap() 동작 원리"
    각 원소(문장)에 람다식을 적용해 스트림(단어 배열 스트림)으로 변환한 후, 여러 스트림을 다시 하나의 평평한(flat) 스트림으로 합침.

### 4.3 정렬

스트림 원소들을 오름차순 또는 내림차순으로 정렬하여 새로운 스트림 생성.

- `sorted()` 메소드 사용 (중간 연산)
- 원소 타입 T가 **`Comparable` 인터페이스를 구현**해야 하며, `compareTo()` 메소드로 크기 비교
- 기본형에 대응하는 포장 클래스(Integer, String 등)는 모두 `Comparable` 구현되어 있음

```java
// Book 클래스에 Comparable 구현 필요
class Book implements Comparable<Book> {
    String title; String author; int price;

    // price 기준 오름차순 정렬
    public int compareTo(Book book) {
        return Integer.compare(this.price, book.price);
    }
}

// 정렬 후 출력
books.stream()
    .sorted()
    .forEach(book -> System.out.println(book));
```

!!! warning "sorted()와 Comparable"
    커스텀 클래스를 `sorted()`로 정렬하려면 반드시 `Comparable` 인터페이스를 구현하고 `compareTo()` 메소드를 오버라이딩해야 함.

### 4.4 루핑 (peek)

스트림 원소들을 하나씩 순회하면서 반복적으로 처리하고 새로운 스트림을 생성.

| 메소드 | 연산 종류 | 반환 | 주 용도 |
|:---|:---|:---|:---|
| `peek()` | **중간 연산** | 새로운 스트림 반환 | 디버깅, 로깅 (종료 연산과 함께 사용해야 실행됨) |
| `forEach()` | **종료 연산** | void | 최종 처리 (스트림 소비) |

```java
// peek() + anyMatch() 조합 — Short-circuiting 동작
books.stream()
    .peek(book -> System.out.println(book))  // 중간 연산 (디버깅용)
    .anyMatch(m -> m.price > 20000);          // 종료 연산
// price > 20000인 원소(데이터베이스 입문, 21000)를 찾는 순간 탐색 즉시 중단
// → 그 이후 원소들은 peek()조차 실행되지 않음
```

!!! note "Short-circuiting (단락 평가)"
    `anyMatch()`가 `true`를 반환하는 순간, 지연 평가(Lazy Evaluation) 덕분에 이후 원소에 대한 `peek()` 및 `filter()` 등의 중간 연산이 즉시 중단됨. 대용량 데이터 처리 시 성능 최적화에 유리.

---

## 5. 종료 연산

### 5.1 개요

중간 처리를 거친 스트림에 대해 **최종 결과를 만들거나 동작을 수행**하는 연산.

- 스트림 파이프라인의 마지막에 **한 번만** 수행
- 종료 연산이 수행되기 전까지 스트림 파이프라인은 **실제로 실행되지 않음** (Lazy Evaluation)
- 종료 연산 수행 후 해당 스트림은 **재사용 불가** → 필요하면 스트림을 다시 생성해야 함

### 5.2 집계

원소들의 개수, 합계, 평균, 최대값, 최소값 등을 구하는 종료 연산.

| 메소드 | 반환 타입 | 설명 |
|:---|:---|:---|
| `count()` | `long` | 원소 개수 |
| `sum()` | `int` / `long` / `double` | 합계 (기본형 스트림에서만 사용 가능) |
| `average()` | `OptionalDouble` | 평균 |
| `min()` | `OptionalInt` / `OptionalDouble` 등 | 최솟값 |
| `max()` | `OptionalInt` / `OptionalDouble` 등 | 최댓값 |

!!! warning "Optional 반환 타입"
    `average()`, `min()`, `max()`는 스트림이 비어있을 경우를 대비해 `OptionalDouble`, `OptionalInt` 등을 반환.  
    실제 값을 꺼내려면 `.getAsDouble()`, `.getAsInt()` 호출 필요.  
    반면 `sum()`, `count()`는 바로 기본형(`int`, `long`)을 반환.

```java
int[] intArray = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};

long count = Arrays.stream(intArray).filter(n -> n%2 == 0).count();
System.out.println("2의 배수의 개수 : " + count); // 5

long sum = Arrays.stream(intArray).filter(n -> n%2 == 0).sum();
System.out.println("2의 배수의 합 : " + sum);     // 30

int min = Arrays.stream(intArray).min().getAsInt();
System.out.println("최소값 : " + min);            // 1

double avg = Arrays.stream(intArray).average().getAsDouble();
System.out.println("평균 : " + avg);              // 5.5
```

### 5.3 매칭

스트림 원소들이 특정 조건을 만족하는지 확인하는 종료 연산. 모두 `boolean` 반환.

| 메소드 | 반환 조건 |
|:---|:---|
| `anyMatch(Predicate)` | 최소 **하나**의 원소가 조건을 만족하면 `true` |
| `allMatch(Predicate)` | **모든** 원소가 조건을 만족하면 `true` |
| `noneMatch(Predicate)` | **모든** 원소가 조건을 만족하지 않으면 `true` |

```java
int[] intArray = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};

boolean result;
result = Arrays.stream(intArray).anyMatch(n -> n%2 == 0);
System.out.println("적어도 하나는 2의 배수인가? " + result); // true

result = Arrays.stream(intArray).allMatch(n -> n%2 == 0);
System.out.println("모두 2의 배수인가? " + result);         // false

result = Arrays.stream(intArray).filter(n -> n%2 != 0)
                                .noneMatch(n -> n%2 == 0);
System.out.println("모두 2의 배수가 아닌가? " + result);     // true
```

### 5.4 수집 (collect)

스트림 원소들을 필터링 또는 매핑한 후 최종적으로 **새로운 컬렉션(List, Set, Map)을 생성**하는 종료 연산.

- `Collectors` 클래스: 스트림 요소를 수집하는 데 사용되는 다양한 static 유틸리티 메소드 제공
- `collect()`의 인자로 `Collectors.toList()`, `Collectors.toSet()`, `Collectors.toMap()` 등을 사용

```java
// filter 후 List로 수집
List<Member> male_members = members.stream()
    .filter(member -> member.getGender().equals("남"))
    .collect(Collectors.toList());

// filter 후 Set으로 수집 (중복 자동 제거)
Set<Member> female_members = members.stream()
    .filter(member -> member.getGender().equals("여"))
    .collect(Collectors.toSet());

// Map으로 수집: key=이름, value=나이
Map<String, Integer> ages = female_members.stream()
    .collect(Collectors.toMap(
        member -> member.getName(),   // key mapper
        member -> member.getAge()     // value mapper
    ));
System.out.println(ages);
```

---

## 6. 시험 출제 포인트 정리

!!! tip "핵심 포인트 1 — 스트림 생성 방법 구분"
    - 배열: `Arrays.stream(배열)` ← `배열.stream()` 불가!  
    - 컬렉션(List, Set): `컬렉션.stream()`  
    - HashMap: `map.entrySet().stream()`

!!! tip "핵심 포인트 2 — peek() vs forEach() 구분"
    - `peek()`: **중간 연산** (스트림 반환, 주로 디버깅용, 종료 연산이 없으면 실행 안 됨)  
    - `forEach()`: **종료 연산** (void 반환, 스트림 소비)

!!! tip "핵심 포인트 3 — 집계 함수 반환 타입"
    - `sum()`, `count()` → 기본형(`int`, `long`) 직접 반환  
    - `average()`, `min()`, `max()` → `OptionalDouble`, `OptionalInt` 반환 → `.getAsDouble()`, `.getAsInt()` 필요

!!! tip "핵심 포인트 4 — distinct()와 sorted()의 전제 조건"
    - `distinct()`: 해당 클래스에 **`hashCode()`와 `equals()`** 재정의 필요  
    - `sorted()`: 해당 클래스가 **`Comparable` 구현** 및 `compareTo()` 오버라이딩 필요

!!! tip "핵심 포인트 5 — 지연 평가 (Lazy Evaluation)"
    종료 연산(`forEach`, `count` 등)이 호출될 때까지 `filter()`, `map()`, `peek()` 등 중간 연산은 **단 한 번도 실행되지 않음**.

---

## 7. 예상 시험 문제

**Q1.** 배열을 스트림으로 만들려고 한다. 빈칸에 들어갈 코드는?

```java
int[] numbers = {1, 2, 3, 4, 5};
IntStream numberStream = _____________________;
```

① `IntStream.range(numbers)` &nbsp;&nbsp; ② `Arrays.stream(numbers)` &nbsp;&nbsp; ③ `numbers.stream()` &nbsp;&nbsp; ④ `numbers.getStream()`

??? success "정답 및 해설"
    **정답: ② `Arrays.stream(numbers)`**  
    배열에서 스트림을 생성할 때는 `Arrays` 유틸리티 클래스의 정적 메소드를 사용.  
    `numbers.stream()`은 `List`, `Set` 같은 Collection 객체에서만 사용 가능.

---

**Q2.** 다음 코드의 빈칸에 들어갈 메소드는?

```java
List<String> words = Arrays.asList("banana", "orange", "grape", "strawberry", "kiwi");
List<String> result = words.stream()
    .______(word -> word.length() >= 5)
    .map(str -> str.toUpperCase())
    .sorted()
    .collect(Collectors.toList());
```

① `peek` &nbsp;&nbsp; ② `map` &nbsp;&nbsp; ③ `match` &nbsp;&nbsp; ④ `filter`

??? success "정답 및 해설"
    **정답: ④ `filter`**  
    조건(`word.length() >= 5`)에 맞는 원소만 추출하는 중간 연산은 `filter()`.  
    `filter()`는 `Predicate`(참/거짓 반환 함수형 인터페이스)를 인자로 받아 `true`인 요소만 통과시킴.

---

**Q3. (서술형)** 중간 연산과 종료 연산의 차이를 설명하시오.

??? success "모범 답안"
    **중간 연산(Intermediate Operation)**은 `filter()`, `map()` 등과 같이 스트림의 요소를 변환하거나 걸러내어 **새로운 스트림을 반환**하는 연산이다. 연속해서 파이프라인 형태로 연결(메소드 체이닝)할 수 있으며, 종료 연산이 호출될 때까지 실행을 미루는 **지연 평가(Lazy Evaluation)** 특성을 가진다.

    **종료 연산(Terminal Operation)**은 `forEach()`, `count()`, `collect()` 등과 같이 스트림 파이프라인의 마지막에 **단 한 번만 수행**되는 연산이다. 스트림을 소비하여 최종적인 결과값을 도출하거나 특정 동작을 수행하며, 종료 연산 실행 후에는 해당 스트림을 다시 사용할 수 없다.
