# 주제별 요약 04 — 멀티스레드 · JDBC · 라이브러리/모듈 (13~15강)

> 시험 직전 빠른 복습용. 핵심만 압축.

---

## 멀티스레드 핵심 [★★★]

### 스레드 생성 방법 2가지

| 방법 | 코드 | 권장 여부 |
|------|------|:---------:|
| Thread 클래스 상속 | `class MyThread extends Thread` | △ |
| Runnable 구현 | `class MyThread implements Runnable` | ✅ 권장 |

**Runnable 권장 이유**: Java 다중 상속 불가 → Thread 상속 시 다른 클래스 상속 불가

### 스레드 상태 흐름

```
객체 생성 → Startable → [start()] → Runnable → [CPU 획득] → Running
                                         ↑                      |
                                    notify()/interrupt()   sleep()/join()/wait()
                                         |                      ↓
                                         +------- Not Running ←-+
                                                      |
                                               run() 종료 → Dead
```

**`start()` 호출 후 = Runnable(대기) 상태** (Running 아님!)

---

### Not Running 진입 메소드 [★★★]

| 메소드 | 소속 | 설명 |
|--------|:----:|------|
| `sleep(millis)` | `Thread` | 지정 시간 대기 |
| `join()` | `Thread` | this 스레드 종료까지 현재 스레드 대기 |
| `wait()` | **`Object`** | 스스로 Not Running. `notify()` 올 때까지 |

!!! warning "wait()/notify() 소속 [★★★ 최빈출]"
    `wait()`와 `notify()`는 **`Thread`가 아닌 `Object` 클래스** 소속!  
    반드시 `synchronized` 메소드/블록 안에서만 사용 가능.

---

### 동기화 핵심 [★★★]

| 구분 | 내용 |
|------|------|
| **목적** | '순서대로 실행' ❌ → **'한 번에 하나만 (상호 배제)' ✅** |
| **키워드** | `synchronized` |
| **동작** | 해당 객체에 대한 lock 획득. lock 가진 스레드 작업 중이면 다른 스레드 대기 |

---

## JDBC 핵심 [★★★]

### JDBC 5단계

```
1. import java.sql.*;
2. Class.forName("드라이버") [생략 가능]
3. Connection conn = DriverManager.getConnection(url, user, pass)
4. SQL 실행 및 결과 처리
5. 자원 반납 (close)
```

### Statement vs PreparedStatement [★★★]

| 구분 | Statement | PreparedStatement |
|------|:---------:|:-----------------:|
| SQL 지정 시점 | 실행 시 | **객체 생성 시** |
| 상속 관계 | 부모 | **Statement의 자식** |
| SQL 인젝션 | 취약 | **방어됨** |
| 성능 | 낮음 | **Precompile으로 높음** |

### 반환 타입 암기 [★★★]

| 메소드 | 반환 타입 |
|--------|-----------|
| `executeQuery()` | **`ResultSet`** |
| `executeUpdate()` | **`int`** (영향받은 행 수) |

### ResultSet 인덱스 주의 [★★]

- **컬럼 인덱스 = 1부터 시작** (Java 배열처럼 0 아님!)
- PreparedStatement `?` 인덱스도 1부터

### DBMS ↔ Java 자료형

| DBMS | Java | 메소드 |
|------|------|--------|
| CHAR/VARCHAR | `String` | `getString()` / `setString()` |
| INTEGER | `int` | `getInt()` / `setInt()` |
| DATE | `java.sql.Date` | `getDate()` / `setDate()` |

---

## 라이브러리 vs 모듈 [★★★]

| 구분 | 라이브러리 | 모듈 |
|------|:---------:|:----:|
| 도입 | 초기 자바 | **Java 9 (JPMS)** |
| 배포 | `.jar` | `.jar` + `module-info.java` |
| 접근 제어 | `public` = 어디서나 | **`exports` 없으면 외부 불가** |
| 추가 경로 | **Classpath** | **Modulepath** |

---

### module-info.java 지시어 [★★★]

| 키워드 | 뒤에 오는 대상 | 설명 |
|--------|:--------------:|------|
| `exports` | **패키지명** | 해당 패키지를 외부에 공개 |
| `requires` | **모듈명** | 다른 모듈 의존 선언 |
| `requires transitive` | **모듈명** | 의존성 자동 전파 |

### java.base 특수성 [★★]

- `requires java.base;` 선언 **없어도** 자동 포함 (유일한 예외)
- 포함: `java.lang`, `java.io`, `java.nio`, `java.util` 등

### JDBC 모듈 선언 [★★]

```java
// module-info.java
module com.example.app {
    requires java.sql;  // java.sql은 java.base 밖 → 반드시 선언!
}
```

---

## 오답 주의 패턴 (13~15강)

- `wait()`/`notify()` 소속 → **`Object` 클래스** (Thread 아님!)
- 동기화 = '순서대로 실행' → **틀림!** 정답은 **'상호 배제'**
- `PreparedStatement`는 `Statement`의 → **자식** (부모 아님!)
- ResultSet 컬럼 인덱스 → **1부터** (0이 아님!)
- 모듈 추가 경로 → **Modulepath** (Classpath 아님!)
- `exports` 뒤 → **패키지명** / `requires` 뒤 → **모듈명**
- JDBC 관련 클래스 (`Connection`, `Statement`, `ResultSet`) 패키지 → **`java.sql`**  
  (`Runnable`은 `java.lang` — JDBC 무관!)
