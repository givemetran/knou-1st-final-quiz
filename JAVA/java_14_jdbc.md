# 14강. JDBC 프로그래밍

## 1. 데이터베이스 기초

**데이터베이스(DB)**: 데이터를 모아놓은 집합 장소

**DBMS (데이터베이스 관리 시스템)**: 데이터베이스의 효과적 관리를 위한 응용 소프트웨어 (MariaDB, MySQL, Oracle 등)

관계형 DBMS에서는 데이터를 **테이블(Table)** 형태로 저장하며, 구조는 다음과 같다:

- DBMS → 여러 데이터베이스로 구성
- 데이터베이스 → 여러 테이블로 구성
- 테이블 → 여러 레코드(행)로 구성
- 레코드 → 여러 필드(열)로 구성
- 각 필드에 데이터를 저장하며, 레코드를 식별하는 **키 필드**가 존재

### 관계형 데이터베이스 용어 정리

| 용어 | 설명 | 동의어 |
|------|------|--------|
| **테이블 (Table)** | 관계형 DB에서 데이터 구조화를 위한 기본 자료 구조. 고유한 이름을 가짐 | - |
| **레코드 (Record)** | 테이블의 가로줄. 연관된 필드들의 묶음이자 데이터 처리의 기본 단위 | 행(Row), 엔터티(Entity) |
| **필드 (Field)** | 테이블의 세로줄. 실제 데이터 값이 저장되는 속성 | 열(Column), 속성(Attribute) |
| **스키마 (Schema)** | 테이블의 이름과 구조(필드 이름, 데이터 타입, 길이 등)를 정의한 정보 | - |

??? example "테이블 예시"
    | ID | 제목 | 작성자 | 작성날짜 | 조회수 | 내용 |
    |----|------|--------|----------|--------|------|
    | 1 | 시작 | 홍길동 | 2024/05/11 | 1252 | 첫 번째 글의 내용 |
    | 2 | 과정 | 이순신 | 2024/05/12 | 197 | 두 번째 글의 내용 |
    | 3 | 마무리 | 김유신 | 2024/05/13 | 94 | 세 번째 글의 내용 |

    위 테이블의 스키마(구조 정의):

    | 필드 이름 | 데이터 타입 | 길이 |
    |-----------|-------------|------|
    | ID | INT | - |
    | 제목 | VARCHAR | 100 |
    | 작성자 | VARCHAR | 20 |
    | 작성날짜 | DATE | - |
    | 조회수 | INT | - |
    | 내용 | VARCHAR | 500 |

---

## 2. JDBC (Java DataBase Connectivity)

**JDBC**: Java 프로그램에서 관계형 DBMS와 연동하여 데이터를 사용하고 관리할 수 있게 해주는 **Java API 표준 규격**

- 데이터베이스에 연결하고, 질의·갱신·삽입·삭제를 요청하고 결과를 받기 위한 프로그래밍 방법을 제공
- JDK의 일부로 포함되어 있음 (`java.sql` 패키지)

### JDBC 드라이버

- JDBC API는 **DBMS 제조사가 제공하는 JDBC 드라이버**를 통해 구현됨
- 사용하려는 DBMS의 JDBC 드라이버를 별도로 다운로드 받아 설치해야 함
- MariaDB의 경우 **Java 8+ Connector** (`.jar` 파일)가 필요
    - `mariadb-java-client-3.3.3.jar` 다운로드 후 Eclipse 프로젝트의 Classpath에 추가

---

## 3. MariaDB 연동 프로그래밍 5단계

```java
// 1단계: JDBC 패키지 import
import java.sql.*;

// 2단계: JDBC 드라이버 로드 (최신 버전에서는 생략 가능)
Class.forName("org.mariadb.jdbc.Driver");

// 3단계: DB 서버 연결 → Connection 객체 생성
String url  = "jdbc:mariadb://localhost:3306/world";
String user = "root";
String pass = "mariadb";
Connection conn = DriverManager.getConnection(url, user, pass);

// 4단계: SQL 구문 실행 및 결과 처리
Statement stmt = conn.createStatement();
ResultSet rs   = stmt.executeQuery("SELECT * FROM city LIMIT 0, 50");
while (rs.next()) {
    System.out.println(rs.getInt("ID") + " " + rs.getString("Name"));
}

// 5단계: 자원 반납 (try-with-resources 사용 시 자동 처리)
rs.close();
stmt.close();
conn.close();
```

!!! tip "try-with-resources 권장"
    `finally` 블록에서 직접 `close()`를 호출하는 대신, `try-with-resources` 구문을 사용하면 자원이 자동으로 해제된다.

    ```java
    try (Connection conn = DriverManager.getConnection(url, user, pass);
         Statement  stmt = conn.createStatement();
         ResultSet  rs   = stmt.executeQuery("SELECT * FROM city LIMIT 0, 50")) {
        while (rs.next()) {
            System.out.print(String.format("%-10d", rs.getInt("ID")));
            System.out.println(String.format("%-35s", rs.getString("Name")));
        }
    } // 블록 종료 시 rs → stmt → conn 순으로 자동 close
    ```

---

## 4. 주요 JDBC 객체

### 4-1. Statement 객체

SQL 구문을 실행하고 결과를 반환해 주는 객체. `Connection.createStatement()`로 생성한다.

| 메서드 | 반환 타입 | 설명 |
|--------|-----------|------|
| `execute(String sql)` | `boolean` | SQL 구문 실행. SELECT이면 `true` 반환 후 `getResultSet()`으로 결과 획득. INSERT/UPDATE/DELETE이면 `false` 반환 후 `getUpdateCount()`로 영향 행 수 획득 |
| `getResultSet()` | `ResultSet` | 직전 `execute()` 결과(SELECT)를 반환 |
| `getUpdateCount()` | `int` | 직전 `execute()` 결과(SELECT 제외)로 영향받은 행의 수를 반환 |
| `executeQuery(String sql)` | `ResultSet` | SELECT 구문 실행. 결과 테이블인 `ResultSet` 객체 반환 |
| `executeUpdate(String sql)` | `int` | INSERT/UPDATE/DELETE 구문 실행. 영향받은 행의 수 반환 |

```java
// executeQuery 사용 예
ResultSet rs = stmt.executeQuery("SELECT * FROM city LIMIT 0, 50");

// execute 사용 예
if (stmt.execute("SELECT * FROM city LIMIT 0, 50")) {
    ResultSet rs = stmt.getResultSet();
}

// executeUpdate 사용 예
int count = stmt.executeUpdate("DELETE FROM city WHERE ID = 1");
System.out.println(count + "개의 행이 삭제되었습니다.");
```

### 4-2. ResultSet 객체

`SELECT` 구문의 실행 결과를 나타내는 테이블 객체. `Statement.executeQuery()` 또는 `Statement.getResultSet()`이 반환한다.

- **커서(Cursor)**: 테이블에서 한 행을 가리키는 포인터
    - 초기값은 첫 행의 **직전**을 가리킴 (데이터 없음)
    - `next()`를 호출해야 첫 번째 행으로 이동

| 메서드 | 반환 타입 | 설명 |
|--------|-----------|------|
| `next()` | `boolean` | 커서를 다음 행으로 이동. 데이터가 있으면 `true`, 없으면 `false` |
| `previous()` | `boolean` | 커서를 이전 행으로 이동 |
| `getStatement()` | `Statement` | 현재 ResultSet을 생성시킨 Statement 객체를 반환 |
| `getString(int index)` / `getString(String columnName)` | `String` | 현재 행의 해당 열 문자열 값 반환. **첫 번째 필드의 인덱스는 1** |
| `getInt(int index)` / `getInt(String columnName)` | `int` | 현재 행의 해당 열 int 값 반환 |
| `getDate(int index)` / `getDate(String columnName)` | `java.sql.Date` | 현재 행의 해당 열 날짜 값 반환 |

!!! warning "인덱스는 1부터 시작"
    Java 배열과 달리, JDBC에서 ResultSet의 컬럼 인덱스와 PreparedStatement의 파라미터(`?`) 인덱스는 **1부터 시작**한다.

### 4-3. PreparedStatement 객체

**Precompile된 SQL 문**을 표현하는 객체. `Connection.prepareStatement(String sql)`로 생성하며, 생성 시점에 SQL 구문이 인자로 주어진다는 점이 `Statement`와의 핵심 차이다.

| 구분 | `Statement` | `PreparedStatement` |
|------|-------------|---------------------|
| SQL 지정 시점 | 실행 시(`executeQuery(sql)`) | 객체 생성 시(`prepareStatement(sql)`) |
| 파라미터 처리 | SQL 문자열에 직접 값 결합 | `?` 플레이스홀더 + `setXxx()` 메서드 |
| 실행 메서드 인자 | SQL 문자열 필요 | 인자 없음 |
| 반복 실행 성능 | 상대적으로 낮음 | 높음 (precompile) |
| SQL 인젝션 방지 | 취약 | 방어됨 |

**PreparedStatement 주요 메서드:**

| 메서드 | 반환 타입 | 설명 |
|--------|-----------|------|
| `execute()` | `boolean` | 객체가 가진 SQL 구문을 실행 |
| `executeQuery()` | `ResultSet` | SELECT 구문 실행 후 ResultSet 반환 |
| `executeUpdate()` | `int` | INSERT/UPDATE/DELETE 구문 실행 후 영향받은 행 수 반환 |
| `setInt(int parameterIndex, int x)` | `void` | `?`에 int 값 지정. **첫 번째 `?`의 인덱스는 1** |
| `setString(int parameterIndex, String x)` | `void` | `?`에 문자열 값 지정 |
| `setDate(int parameterIndex, java.sql.Date x)` | `void` | `?`에 날짜 값 지정 |

```java
// PreparedStatement 사용 예
String query = "SELECT * FROM city WHERE population > ?";
try (Connection conn = DriverManager.getConnection(url, user, pass);
     PreparedStatement ps = conn.prepareStatement(query)) {

    ps.setInt(1, 9000000);  // 첫 번째 ?에 값 지정 (인덱스 1부터)
    ResultSet rs = ps.executeQuery();
    while (rs.next()) {
        System.out.print(rs.getInt("ID") + " ");
        System.out.println(rs.getString("Name"));
    }
}
```

### 4-4. DatabaseMetaData 객체

DBMS 자체(드라이버, 서버)의 정보를 제공하는 인터페이스. `Connection.getMetaData()`로 생성한다.

| 메서드 | 반환 타입 | 설명 |
|--------|-----------|------|
| `getDriverName()` | `String` | JDBC 드라이버 이름 반환 |
| `getDriverVersion()` | `String` | JDBC 드라이버 버전 반환 |
| `getURL()` | `String` | 연결에 사용된 DBMS URL 반환 |
| `getUserName()` | `String` | 연결에 사용된 데이터베이스 사용자명 반환 |

```java
try (Connection conn = DriverManager.getConnection(url, user, pass)) {
    DatabaseMetaData meta = conn.getMetaData();
    System.out.println(meta.getDriverName());    // MariaDB Connector/J
    System.out.println(meta.getDriverVersion()); // 3.3.3
    System.out.println(meta.getURL());           // jdbc:mariadb://localhost/world?...
    System.out.println(meta.getUserName());      // root
}
```

### 4-5. ResultSetMetaData 객체

`ResultSet`의 **구조 정보**(컬럼 개수, 이름, 타입, 테이블명 등)를 얻을 때 사용하는 객체. `ResultSet.getMetaData()`로 생성한다.

| 메서드 | 반환 타입 | 설명 |
|--------|-----------|------|
| `getColumnCount()` | `int` | ResultSet의 컬럼 개수 반환 |
| `getColumnName(int index)` | `String` | index 위치의 컬럼 이름 반환 |
| `getColumnType(int index)` | `int` | index 위치의 컬럼 자료형 반환 (`java.sql.Types` 상수) |
| `getTableName(int index)` | `String` | index 위치의 컬럼을 포함하는 테이블 이름 반환 |

```java
ResultSetMetaData rsmd = rs.getMetaData();
int colCount = rsmd.getColumnCount();

// 컬럼명 출력
for (int i = 1; i < colCount; i++) {
    System.out.print(rsmd.getColumnName(i) + ", ");
}
// 출력: ID, Name, CountryCode, District,

// 컬럼 타입에 따라 값 출력
while (rs.next()) {
    for (int i = 1; i < colCount; i++) {
        switch (rsmd.getColumnType(i)) {
            case Types.INTEGER -> System.out.print(rs.getInt(i)    + ", ");
            case Types.CHAR    -> System.out.print(rs.getString(i) + ", ");
        }
    }
    System.out.println();
}
```

---

## 5. DBMS ↔ Java 자료형 변환

| DBMS 자료형 | Java 자료형 | ResultSet 메서드 | PreparedStatement 메서드 |
|-------------|-------------|------------------|--------------------------|
| `CHAR` | `String` | `getString()` | `setString()` |
| `VARCHAR` | `String` | `getString()` | `setString()` |
| `INTEGER` | `int` | `getInt()` | `setInt()` |
| `DATE` | `java.sql.Date` | `getDate()` | `setDate()` |

---

## 6. 시험 출제 포인트 🎯

1. **메서드 반환 타입 매칭**
    - `executeQuery()` → `ResultSet` 반환
    - `executeUpdate()` → `int` 반환 (영향받은 행의 수)

2. **PreparedStatement의 특징**
    - `Statement`의 **자식** 인터페이스 (Statement가 부모)
    - 객체 생성 시점에 SQL 지정 (Statement는 실행 시 지정)
    - SQL 인젝션 방지 + 반복 실행 시 성능 우수 (Precompile)

3. **자원 해제**: `try-with-resources` 구문으로 자동 해제 권장

4. **인덱스는 1부터**: ResultSet 컬럼 인덱스, PreparedStatement `?` 인덱스 모두 **0이 아닌 1**부터 시작

5. **JDBC 핵심 API 식별**: `Connection`, `DriverManager`, `Statement`, `PreparedStatement`, `ResultSet` 등은 모두 `java.sql` 패키지. `Runnable`은 `java.lang` 패키지 (스레드용, JDBC 무관)

---

## 7. 퀴즈

**Q1.** JDBC 프로그래밍에 사용되는 클래스/인터페이스가 아닌 것은?

1. Connection
2. DriverManager
3. Statement
4. Runnable

??? success "정답 및 해설"
    **정답: 4번 (Runnable)**

    Connection, DriverManager, Statement는 모두 `java.sql` 패키지의 JDBC 핵심 API다. Runnable은 `java.lang` 패키지의 스레드 인터페이스로 데이터베이스 연동과 무관하다.

---

**Q2.** PreparedStatement 객체에 대한 설명으로 잘못된 것은?

1. PreparedStatement는 Statement의 부모 인터페이스이다.
2. 객체를 생성할 때 SQL 구문을 지정해야 한다.
3. 같은 SQL 구문을 여러 번 실행할 때 효율적으로 활용될 수 있다.
4. 매개변수를 가지는 SQL 구문을 저장할 수 있다.

??? success "정답 및 해설"
    **정답: 1번**

    PreparedStatement는 Statement 인터페이스를 **상속받아 확장한 자식** 인터페이스다 (Statement가 부모). 2, 3, 4번은 모두 PreparedStatement의 올바른 특징이다.

---

**Q3.** `executeQuery()`를 호출하면 SELECT 구문 실행 결과가 테이블 형태로 리턴된다. 이 데이터 타입은?

??? success "정답 및 해설"
    **정답: `ResultSet`**

    `executeQuery()`는 조회된 결과를 테이블 형태로 담은 `ResultSet` 객체를 반환한다. 이후 `rs.next()`로 커서를 이동시키며 행 단위로 데이터를 읽는다.
