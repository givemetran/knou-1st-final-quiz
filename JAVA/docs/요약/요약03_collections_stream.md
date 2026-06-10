# 주제별 요약 03 — 컬렉션과 스트림 (11강 JCF + 12강 Stream)

> 시험 직전 빠른 복습용. 핵심만 압축.

---

## JCF 인터페이스 특징 비교 [★★★]

| 인터페이스 | 순서 | 중복 | 주요 구현 클래스 |
|:-----------|:----:|:----:|:----------------|
| **Set** | ❌ | ❌ | HashSet, TreeSet |
| **List** | ✅ | ✅ | ArrayList, LinkedList |
| **Queue** | ✅(FIFO) | ✅ | LinkedList |
| **Map** | ❌ | Key:❌ Value:✅ | HashMap, TreeMap |

**Map은 Collection 상속받지 않음** → `add()` 없음, `put()` 사용

---

## ArrayList vs HashSet [★★★]

| | ArrayList | HashSet |
|---|:---------:|:-------:|
| 순서 | ✅ | ❌ |
| 중복 | ✅ | ❌ |
| 인터페이스 | List | Set |

기출 패턴: **"중복 저장 불가"** → Set 계열

---

## ArrayList 주요 메소드 [★★]

| 메소드 | 반환값 | 비고 |
|--------|:------:|------|
| `remove(int index)` | **삭제된 원소** | |
| `set(int index, E e)` | **기존 원소** | 교체 |
| `get(int index)` | 해당 원소 | |
| `indexOf(Object o)` | 첫 등장 인덱스 (없으면 -1) | |

---

## Queue 메소드 쌍 암기 [★★★]

| 동작 | 예외 발생 | null/false 반환 (권장) |
|------|:---------:|:---------------------:|
| 추가 | `add()` | **`offer()`** ✅ |
| 삭제 | `remove()` | **`poll()`** ✅ |
| 읽기 | `element()` | **`peek()`** ✅ |

---

## Map 핵심 [★★]

```java
map.put("국어", 100);
map.put("국어", 90);  // 키 중복 → 90으로 덮어씀 (예외 없음!)
map.get("국어")       // 90
map.keySet()          // 키들의 Set 반환
map.values()          // 값들의 Collection 반환
```

---

## 스트림 생성 방법 [★★★]

| 데이터 소스 | 생성 방법 |
|-------------|-----------|
| 배열 | `Arrays.stream(배열)` ← `배열.stream()` **불가!** |
| 컬렉션(List/Set) | `컬렉션.stream()` |
| 숫자 범위 | `IntStream.rangeClosed(1, 100)` |
| 파일 | `Files.lines(Path)` |
| HashMap | `map.entrySet().stream()` |

---

## 중간 연산 vs 종료 연산 [★★★]

| 구분 | 반환 | 실행 시점 | 주요 메소드 |
|------|------|:---------:|------------|
| **중간 연산** | 새 스트림 | 지연 (종료 연산 시) | `filter()`, `map()`, `sorted()`, `distinct()`, `peek()` |
| **종료 연산** | 결과값 / void | 즉시 | `forEach()`, `count()`, `sum()`, `collect()`, `anyMatch()` |

**peek() = 중간 / forEach() = 종료** — 가장 많이 혼동하는 포인트!

---

## 집계 메소드 반환 타입 [★★★]

| 메소드 | 반환 타입 | 값 꺼내기 |
|--------|-----------|-----------|
| `count()` | `long` | 직접 사용 |
| `sum()` | `int` / `long` | 직접 사용 |
| `average()` | `OptionalDouble` | `.getAsDouble()` 필요 |
| `min()` / `max()` | `OptionalInt` 등 | `.getAsInt()` 필요 |

---

## sorted() / distinct() 전제 조건 [★★]

| 메소드 | 전제 조건 |
|--------|-----------|
| `sorted()` | 해당 클래스가 **`Comparable` 구현** + `compareTo()` 오버라이딩 |
| `distinct()` | 해당 클래스에 **`hashCode()` + `equals()` 재정의** |

---

## 지연 평가 (Lazy Evaluation) [★★]

종료 연산이 호출될 때까지 중간 연산(`filter`, `map`, `peek` 등)은 **단 한 번도 실행되지 않음**.

`anyMatch()` 처럼 단락 평가(short-circuit)를 지원하는 종료 연산은 조건이 만족되는 순간 나머지 처리를 **즉시 중단**.

---

## 오답 주의 패턴

- `배열.stream()` → 불가. **`Arrays.stream(배열)`** 사용
- `HashMap.stream()` → 불가. **`map.entrySet().stream()`** 사용
- `peek()` → 중간 연산 (종료 연산이 없으면 실행 안 됨)
- `map.put()` 키 중복 → 예외 없이 **덮어씀**
- `average()` 반환값 → `OptionalDouble` → `.getAsDouble()` 필요
