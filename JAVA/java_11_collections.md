# 11강. 컬렉션 (JCF)

> 교재 10장 | `java.util` 패키지

---

## 1. JCF 개요

- **컬렉션(Collection)**: 여러 원소를 하나의 그룹으로 묶어 관리하기 위한 자료구조
- **JCF (Java Collections Framework)**: 컬렉션을 표현하고 다루기 위한 **통합 프레임워크** (클래스 + 인터페이스의 집합)
    - 저장, 정렬, 검색, 수정 도구를 표준화된 방식으로 제공
    - **표준화된 인터페이스**: 데이터가 어떻게 표현되는지와 무관하게 일관된 방법으로 다룰 수 있음
    - 모든 클래스와 인터페이스는 **제네릭 타입** → 다루는 자료의 유형을 `<E>`, `<K, V>` 형태로 지정해야 함

---

## 2. JCF 구조 (인터페이스 계층)

```
Iterable
  └── Collection
        ├── Set
        │     └── SortedSet
        ├── List
        └── Queue
              └── Deque

Map (독립)
  └── SortedMap
```

!!! warning "Map은 Collection이 아니다"
    `Map`은 `Collection` 인터페이스를 **상속받지 않는** 독립적인 구조.  
    따라서 `add()` 대신 **`put()`** 을 사용하며, `for-each` 직접 순회 불가.

---

## 3. JCF 주요 인터페이스 특징 비교

| 인터페이스 | 순서 유지 | 중복 허용 | 데이터 형태 | 주요 구현 클래스 |
|:---|:---:|:---:|:---|:---|
| **Set** | ❌ | ❌ | 단일 원소 | `HashSet`, `LinkedHashSet`, `TreeSet` |
| **List** | ⭕ | ⭕ | 단일 원소 | `ArrayList`, `LinkedList`, `Vector`, `Stack` |
| **Queue** | ⭕ (FIFO) | ⭕ | 단일 원소 | `LinkedList` |
| **Map** | ❌ | Key: ❌ / Value: ⭕ | `<Key, Value>` 쌍 | `HashMap`, `LinkedHashMap`, `TreeMap` |

!!! tip "Iterable과 for-each"
    `Collection`은 `Iterable`을 상속받으므로 `Set`, `List`, `Queue`는 모두 **향상된 for문(for-each)** 사용 가능.  
    `Map`은 `Iterable` 미구현 → `keySet()` 또는 `values()`로 변환 후 순회.

---

## 4. 구현 방식별 클래스 분류표

|  | Set | List | Queue | Map |
|:---|:---:|:---:|:---:|:---:|
| 해시테이블 | `HashSet` | | | `HashMap` |
| 배열 | | `ArrayList` `Vector` `Stack` | | |
| 연결리스트 | | `LinkedList` | `LinkedList` | |
| 해싱+연결리스트 | `LinkedHashSet` | | | `LinkedHashMap` |
| 정렬 | `SortedSet` | | | `SortedMap` |
| 트리 | `TreeSet` | | | `TreeMap` |

---

## 5. 컬렉션 객체 선언 방법

```java
// ✅ 권장: 변수는 인터페이스 타입, 객체는 구현 클래스로
Set<Integer>    set   = new HashSet<>();
List<Integer>   list  = new ArrayList<>();
List<Integer>   list2 = new LinkedList<>();
Queue<Integer>  queue = new LinkedList<>();
Map<String, Integer> map = new HashMap<>();

// ❌ 비권장: 구현 클래스 타입으로 변수 선언
ArrayList<String> list = new ArrayList<>();  // 다형성 활용 불가
```

> **이유**: 인터페이스 타입으로 선언하면 나중에 구현 클래스를 변경해도 코드 수정 최소화 (다형성).

---

## 6. Collection\<E\> 인터페이스 주요 메소드

### 삽입 / 삭제

| 메소드 | 설명 |
|:---|:---|
| `boolean add(E e)` | 원소 추가. 성공 시 `true` 리턴 |
| `boolean addAll(Collection<? extends E> c)` | 주어진 컬렉션의 모든 원소를 추가 |
| `boolean remove(Object o)` | 주어진 원소 제거 |
| `boolean removeAll(Collection<?> c)` | 주어진 컬렉션의 모든 원소를 현재 컬렉션에서 제거 |
| `boolean retainAll(Collection<?> c)` | 주어진 컬렉션에 있는 원소만 남기고 나머지 제거 (교집합) |
| `void clear()` | 모든 원소 제거 |

### 탐색

| 메소드 | 설명 |
|:---|:---|
| `boolean contains(Object o)` | 원소 포함 여부. 포함 시 `true` |
| `boolean containsAll(Collection<?> c)` | 주어진 컬렉션의 모든 원소가 포함되면 `true` |
| `boolean isEmpty()` | 비어있으면 `true` |

### 기타

| 메소드 | 설명 |
|:---|:---|
| `int size()` | 원소 개수 리턴 |
| `int hashCode()` | 해시 코드값 리턴 |
| `Object[] toArray()` | 배열로 변환하여 리턴 |
| `Iterator<E> iterator()` | Iterator 객체 리턴 |
| `boolean equals(Object)` | 같은 원소를 같은 순서로 포함하면 `true` |

---

## 7. HashSet 클래스

- `Set` 인터페이스 구현 | **해싱(Hashing)** 기법으로 데이터 저장
- 순서 없음, 중복 불허
- 중복 판별: **`equals()`** 메소드로 비교 → `true`이면 `add()` 시 `false` 리턴

```java
Set<String> set = new HashSet<String>();
set.add("one"); set.add("two");
set.add("three"); set.add("four");

System.out.println(set.add(new String("one")));        // false (중복)
System.out.println(set.size());                        // 4
System.out.println(set.contains("four"));              // true
System.out.println(set.contains(new String("one")));   // true (equals로 비교)

set.remove("four");
set.remove(new String("one"));  // 객체가 달라도 equals()가 같으면 제거됨
System.out.println(set.size()); // 2

set.clear();
System.out.println(set.size()); // 0
```

---

## 8. ArrayList\<E\> 클래스

- `List` 인터페이스 구현 | **크기 조절 가능한 배열**로 구현
- 중복 허용, 입력 순서 유지
- 인덱스(첨자)로 특정 위치 참조/수정 가능

### 주요 메소드

| 메소드 | 설명 |
|:---|:---|
| `boolean add(E e)` | 맨 뒤에 원소 삽입 |
| `void add(int index, E element)` | 해당 인덱스 위치에 삽입 (기존 원소는 뒤로 밀림) |
| `boolean remove(Object o)` | 해당 원소 삭제. 성공 시 `true` |
| `E remove(int index)` | 해당 인덱스 원소 삭제 후 **삭제된 원소** 리턴 |
| `E get(int index)` | 해당 인덱스 원소 리턴 |
| `E set(int index, E element)` | 해당 인덱스 원소를 교체. **기존 원소** 리턴 |
| `int indexOf(Object o)` | 처음 등장하는 인덱스 리턴 (없으면 -1) |
| `int lastIndexOf(Object o)` | 마지막 등장 인덱스 리턴 |
| `List<E> subList(int from, int to)` | `from` 이상 `to` 미만 부분 리스트 리턴 |
| `ListIterator<E> listIterator()` | 양방향 반복자 리턴 |

### 예제

```java
List<String> list = new ArrayList<String>();
list.add("one");        // [one]
list.add("two");        // [one, two]
list.add("three");      // [one, two, three]
list.add(1, "one");     // [one, one, two, three]  ← 인덱스 1에 삽입
list.add("five");       // [one, one, two, three, five]

System.out.println(list.size());              // 5
System.out.println(list.indexOf("one"));      // 0
System.out.println(list.get(2));              // two
System.out.println(list.lastIndexOf("one"));  // 1
System.out.println(list.set(3, "four"));      // three (기존값 리턴, [one,one,two,four,five])
System.out.println(list.remove(4));           // five  (삭제된값 리턴)
System.out.println(list.remove("one"));       // true  (첫번째 "one" 삭제)
```

---

## 9. 컬렉션 순회 방법 4가지

```java
List<String> list = new ArrayList<String>();
list.add("one"); list.add("two"); list.add("three");

// 방법 1: 전통적 for문
for (int i = 0; i < list.size(); i++)
    System.out.println(list.get(i));

// 방법 2: 향상된 for문 (for-each)
for (String s : list)
    System.out.println(s);

// 방법 3: Iterator
Iterator<String> it = list.iterator();
while (it.hasNext())
    System.out.println(it.next());

// 방법 4: forEach + 람다식
list.forEach(t -> System.out.println(t));
```

### Iterator\<E\> 인터페이스 메소드

| 메소드 | 설명 |
|:---|:---|
| `boolean hasNext()` | 다음 원소가 있으면 `true` |
| `E next()` | 다음 원소를 리턴하고 커서 이동 |
| `void remove()` | 마지막으로 리턴한 원소를 컬렉션에서 제거 |

> `HashSet`, `ArrayList`, `LinkedList` 모두 `iterator()` 메소드로 Iterator 객체를 얻을 수 있음.

---

## 10. LinkedList 클래스

- `List` **및** `Queue` 인터페이스를 **동시에** 구현
- `ArrayList`와 동일하게 List로 사용 가능 (이전 예제에서 `ArrayList` → `LinkedList`로 교체 가능)
- 추가로 **스택(Stack)** 과 **큐(Queue)** 자료구조로도 활용 가능

### Queue로 사용할 때 메소드

| 기능 | 예외 발생 메소드 | 특수값 리턴 메소드 |
|:---|:---:|:---:|
| **추가 (뒤에)** | `add(E)` → 실패 시 예외 | `offer(E)` → 실패 시 `false` |
| **삭제 (앞에서)** | `remove()` → 빈 큐면 예외 | `poll()` → 빈 큐면 `null` |
| **읽기 (앞 원소)** | `element()` → 빈 큐면 예외 | `peek()` → 빈 큐면 `null` |

!!! tip "안전한 Queue 사용"
    빈 큐에서 `remove()`/`element()` 호출 시 예외(`NoSuchElementException`)로 프로그램이 종료됨.  
    **`poll()`/`peek()`은 `null`을 리턴**하므로 안전하게 null 체크 가능.

### Stack으로 사용할 때 메소드

| 메소드 | 설명 |
|:---|:---|
| `void push(E)` | 맨 앞(head)에 원소 추가 |
| `E pop()` | 맨 앞(head)에서 원소 삭제 후 리턴 |

### Queue 구현 예제

```java
LinkedList<String> queue = new LinkedList<String>();
queue.offer("one");
queue.offer("two");
queue.offer("three");
queue.offer("four");

String s = queue.poll();    // "one" 리턴 후 삭제
while (s != null) {
    System.out.println(s);  // one → two → three → four 순서 출력
    s = queue.poll();       // 빈 큐면 null 리턴 → 루프 종료
}
```

---

## 11. Map\<K, V\> 인터페이스 및 HashMap 클래스

### Map 인터페이스 특징

- `(key, value)` 쌍으로 구성된 컬렉션
- **key는 중복 불가** (하나의 key에 하나의 value만 대응)
- 원소들의 순서는 중요하지 않음
- `Collection`을 상속받지 않음 → `add()` 없음, `put()` 사용

### Map\<K, V\> 주요 메소드

| 메소드 | 설명 |
|:---|:---|
| `V put(K key, V value)` | `<키, 값>` 매핑 추가. **키가 이미 존재하면 값을 덮어쓰고 기존 값 리턴** |
| `V get(Object key)` | 키에 매핑된 값 리턴. 없으면 `null` |
| `V remove(Object key)` | 키에 대응하는 매핑 제거 후 값 리턴. 없으면 `null` |
| `boolean containsKey(Object key)` | 키가 존재하면 `true` |
| `Set<K> keySet()` | 모든 **키**를 `Set` 객체로 리턴 |
| `Collection<V> values()` | 모든 **값**을 `Collection` 객체로 리턴 |

!!! warning "put() 중복 키 처리"
    이미 존재하는 키로 `put()`을 호출하면 **기존 값이 새 값으로 덮어써짐**.  
    추가가 아니라 **수정(update)** 으로 동작함.

### HashMap 기본 예제

```java
Map<String, Integer> scores = new HashMap<>();
scores.put("국어", 100);
scores.put("영어", 95);
scores.put("수학", 80);
scores.put("국어", 90);  // 키 중복 → 값이 90으로 덮어써짐

System.out.println(scores.get("국어"));        // 90
System.out.println(scores.containsKey("수학")); // true
System.out.println(scores.remove("영어"));     // 95 (제거된 값 리턴)

// 키 순회
for (String key : scores.keySet())
    System.out.println(key + " : " + scores.get(key));

// 값만 순회
for (int val : scores.values())
    System.out.println(val);
```

### 중첩 HashMap 예제 (복잡한 자료 관리)

```java
// 구조: scores = HashMap<이름, HashMap<과목, 점수>>
//        names  = ArrayList<이름>
Map<String, Integer> lectures;
Map<String, Map>     scores = new HashMap<>();
List<String>         names  = new ArrayList<String>();

names.add("김철수");
names.add("이영희");

Iterator<String> it = names.iterator();
while (it.hasNext()) {
    String name = it.next();
    lectures = new HashMap<String, Integer>();
    if (name.equals("김철수")) {
        lectures.put("국어", 100); lectures.put("영어", 95); lectures.put("수학", 80);
    } else {
        lectures.put("국어", 90);  lectures.put("영어", 95); lectures.put("수학", 95);
    }
    scores.put(name, lectures);
}

// 출력
Iterator<String> it2 = names.iterator();
while (it2.hasNext()) {
    String name = it2.next();
    System.out.println(name);
    System.out.println("국어 : " + scores.get(name).get("국어"));
    System.out.println("영어 : " + scores.get(name).get("영어"));
    System.out.println("수학 : " + scores.get(name).get("수학"));
}
// 출력:
// 김철수
// 국어 : 100 / 영어 : 95 / 수학 : 80
// 이영희
// 국어 : 90  / 영어 : 95 / 수학 : 95
```

---

## 12. 시험 출제 포인트 정리

### ① ArrayList vs HashSet 구분

| 구분 | ArrayList | HashSet |
|:---|:---:|:---:|
| 순서 유지 | ⭕ | ❌ |
| 중복 허용 | ⭕ | ❌ |
| 인터페이스 | List | Set |

> **기출 패턴**: "중복 저장 불가"인 것 → `Set` 계열. ArrayList는 중복 허용.

### ② Queue 메소드 쌍 암기

| 동작 | 예외 발생 | null/false 리턴 |
|:---|:---:|:---:|
| 추가 | `add()` | `offer()` ✅ |
| 삭제 | `remove()` | `poll()` ✅ |
| 읽기 | `element()` | `peek()` ✅ |

> 실무·시험 모두 **`offer` / `poll` / `peek`** 권장.

### ③ Map 컬렉션 뷰 메소드

- `keySet()` → 키들의 **`Set`** 리턴
- `values()` → 값들의 **`Collection`** 리턴

### ④ Key 중복 put() 동작

```java
map.put("국어", 100);
map.put("국어", 90);   // 예외 없이 90으로 덮어씀
System.out.println(map.get("국어")); // 90
```

### ⑤ HashMap vs HashSet 혼동 주의

- `HashMap` → `Map` 계열 → `<Key, Value>` 쌍 저장
- `HashSet` → `Set` 계열 → 단일 원소, Key-Value 아님

---

## 13. 퀴즈

**Q1.** ArrayList 클래스에 관한 설명으로 옳지 않은 것은?

1. List 인터페이스를 구현한 클래스이다.
2. 여러 원소를 저장하기 위해 내부적으로 배열을 사용한다.
3. 원소의 순서가 의미를 가진다.
4. 같은 자료를 중복으로 저장할 수 없다.

??? success "정답 및 해설"
    **정답: 4번**  
    ArrayList는 **중복 저장을 허용**한다. 중복을 허용하지 않는 것은 `Set` 계열(HashSet 등)의 특징.

---

**Q2.** `(key, value)` 형태로 데이터를 다루지 않는 것은?

1. HashMap
2. HashSet
3. Hashtable
4. Map

??? success "정답 및 해설"
    **정답: 2번**  
    `HashSet`은 `Set` 인터페이스 구현체로, 단일 원소를 중복 없이 저장한다.  
    `HashMap`, `Hashtable`, `Map`은 모두 `<Key, Value>` 쌍으로 데이터를 다룬다.

---

**Q3.** LinkedList로 Queue를 구현할 때, 자료를 추가하는 메소드와 삭제하는 메소드는?

??? success "정답 및 해설"
    - 추가: **`offer(E)`** (또는 `add(E)`)
    - 삭제: **`poll()`** (또는 `remove()`)  
    
    강의에서는 예외 방지를 위해 `offer` / `poll` 사용을 권장.

---

*다음 강: 12강 - 컬렉션과 스트림*
