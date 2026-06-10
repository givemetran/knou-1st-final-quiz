# 주제별 요약 01 — java.lang 패키지 (8강)

> 시험 직전 빠른 복습용. 핵심만 압축.

---

## Object 클래스 핵심 [★★★]

| 메소드 | 핵심 내용 |
|--------|-----------|
| `toString()` | 기본 반환형 `클래스이름@16진수해시코드`. `print()` 시 자동 호출 |
| `equals()` | 기본 동작은 **주소(참조값) 비교**. String·Integer 등은 **내용 비교**로 재정의됨 |
| `clone()` | `implements Cloneable` 필수. 복제된 객체는 독립적 (다른 주소) |
| `getClass()` | `Class` 객체 반환 → 클래스명, 슈퍼클래스, 필드/메소드 목록 조회 가능 |

**== vs equals() 구분**

| 비교 | 비교 대상 |
|------|-----------|
| `==` | 참조값(주소) |
| `.equals()` | 내용(값) — 재정의된 클래스에 한함 |

---

## String 불변성 (Immutability) [★★★ 최빈출]

```java
String s = new String("Jovo");
s.replace('o', 'a');    // 반환값 버림 → s는 여전히 "Jovo"
System.out.println(s);  // Jovo ← 원본 불변!

// 올바른 사용
s = s.replace('o', 'a');  // s = "Java"
```

**모든 String 변환 메소드는 새 객체를 반환하며 원본을 변경하지 않는다!**

---

## String vs StringBuffer vs StringBuilder [★★]

| 구분 | String | StringBuffer | StringBuilder |
|------|:------:|:------------:|:-------------:|
| 불변 여부 | **Immutable** | Mutable | Mutable |
| 스레드 안전 | ✅ | ✅ | ❌ |
| 속도 (변경 시) | 느림 | 중간 | **가장 빠름** |

- 루프에서 문자열 변경이 많으면 → **StringBuffer / StringBuilder** 사용

---

## 포장 클래스 & 형변환 [★★]

```java
// String → 기본형
int n = Integer.parseInt("123");
double d = Double.parseDouble("3.14");

// 기본형 → String
String s = String.valueOf(123);
String s = Integer.toString(4);

// 박싱 / 언박싱
Integer obj = Integer.valueOf(5);   // 박싱
int n = obj.intValue();              // 언박싱
Integer obj = 5;                     // 자동 박싱
int n = obj;                         // 자동 언박싱
```

---

## System 클래스 핵심 [★]

- 모든 멤버가 `static` → `new` 없이 사용
- 표준 입출력 필드는 **`System` 클래스** 소속 (String 클래스 ❌)

| 필드 | 설명 |
|------|------|
| `System.in` | 표준 입력 (키보드) |
| `System.out` | 표준 출력 (화면) |
| `System.err` | 표준 에러 출력 |

---

## 오답 주의 패턴

- `s.replace(...)` 결과를 저장하지 않으면 s는 **그대로** → 정답: 원본 문자열 출력
- `Integer.equals(Short)` → 타입이 다르므로 **false**
- 표준 입출력 스트림 필드는 **`System` 클래스** (String ❌)
