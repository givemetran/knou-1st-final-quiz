# 요약 2 — SQL (4~6강)

> **암기** = 반드시 외울 것 / **이해** = 흐름 파악 / **★시험★** = 출제 가능성 높음

---

## 흐름: 왜 SQL이 필요한가?

```
관계 대수 (이론) → SQL (실제 구현체)
SQL = 비절차적 언어 (WHAT만 기술, HOW는 DBMS가 결정)
```

### SQL 3분류 ★시험★

| 분류 | 역할 | 대표 명령어 |
|------|------|------------|
| **DDL** | DB 구조(테이블 등) 생성·수정·삭제 | CREATE, ALTER, DROP |
| **DML** | 데이터 CRUD | SELECT, INSERT, UPDATE, DELETE |
| **DCL** | 사용자 권한 관리 | GRANT, REVOKE |

---

## 4강 핵심: DDL

### CREATE TABLE ★시험★

```sql
CREATE TABLE 테이블이름 (
    컬럼명  데이터타입  [제약조건],
    ...
    PRIMARY KEY (컬럼명),
    FOREIGN KEY (컬럼명) REFERENCES 참조테이블(PK컬럼)
);
```

### 주요 데이터 타입

| 타입 | 설명 |
|------|------|
| `CHAR(n)` | 고정 길이 문자 |
| `VARCHAR(n)` | 가변 길이 문자 |
| `INT` | 정수 |
| `FLOAT` | 실수 |
| `DATE` | 날짜 |

### 제약조건 ★시험★

| 제약조건 | 의미 |
|---------|------|
| `NOT NULL` | NULL 불가 |
| `UNIQUE` | 중복 불가 (NULL 허용) |
| `PRIMARY KEY` | NOT NULL + UNIQUE |
| `FOREIGN KEY ... REFERENCES` | 참조 무결성 |
| `CHECK` | 컬럼 값 조건 제한 |
| `DEFAULT` | 기본값 설정 |

### ALTER / DROP

```sql
ALTER TABLE 테이블 ADD COLUMN 컬럼명 타입;      -- 컬럼 추가
ALTER TABLE 테이블 MODIFY COLUMN 컬럼명 타입;   -- 타입 변경
ALTER TABLE 테이블 DROP COLUMN 컬럼명;           -- 컬럼 삭제
DROP TABLE 테이블이름;                           -- 테이블 삭제
```

---

## 5강 핵심: DML — INSERT / UPDATE / DELETE / SELECT 기본

### INSERT ★시험★

```sql
INSERT INTO 테이블이름 VALUES (값1, 값2, ...);
INSERT INTO 테이블이름 (컬럼1, 컬럼2) VALUES (값1, 값2);
-- 문자·날짜는 작은따옴표(' ') 필수
```

### UPDATE / DELETE ★시험★

```sql
UPDATE 테이블 SET 컬럼=값, ... WHERE 조건;
DELETE FROM 테이블 WHERE 조건;
-- WHERE 없으면 전체 행에 적용!
```

### SELECT 기본 구조 ★시험★

```sql
SELECT [DISTINCT] 컬럼1, 컬럼2, ...  -- DISTINCT: 중복 제거
FROM 테이블이름
WHERE 조건
GROUP BY 그룹컬럼
HAVING 그룹조건
ORDER BY 컬럼 [ASC|DESC];
```

> **실행 순서:** FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY

### WHERE 조건 연산자

| 연산자 | 예시 |
|--------|------|
| `BETWEEN a AND b` | 범위 검색 |
| `IN (값1, 값2)` | 목록 중 해당 |
| `LIKE '패턴'` | `%`: 0개 이상 문자, `_`: 1개 문자 |
| `IS NULL` | NULL 검사 |

### 집계 함수 ★시험★

| 함수 | 역할 |
|------|------|
| `COUNT(*)` | 행 수 (NULL 포함) |
| `COUNT(컬럼)` | NULL 제외 행 수 |
| `SUM / AVG / MAX / MIN` | 합계, 평균, 최대, 최소 |

> **함정:** `WHERE`절에는 집계함수 사용 불가 → **HAVING** 사용

---

## 6강 핵심: SELECT 고급 + 조인 + 뷰

### ORDER BY / GROUP BY / HAVING

```sql
SELECT 소속학과, COUNT(*) AS 교수수
FROM 교수
GROUP BY 소속학과
HAVING COUNT(*) >= 2
ORDER BY 교수수 DESC;
```

### 서브쿼리 (WHERE절) ★시험★

| 연산자 | 의미 |
|--------|------|
| `IN` | 서브쿼리 결과에 포함 |
| `NOT IN` | 서브쿼리 결과에 미포함 |
| `EXISTS` | 서브쿼리 결과가 1개 이상 존재 |
| `NOT EXISTS` | 서브쿼리 결과가 없을 때 |

### 조인 종류 ★시험★

| 조인 | 결과 | 핵심 |
|------|------|------|
| `CROSS JOIN` | 모든 조합 (카티시언) | 조건 없음 |
| `INNER JOIN ... ON` | 조건 일치만 | 불일치 제외 |
| `NATURAL JOIN` | 동일 이름 컬럼 자동 조인 | ON절 불필요 |
| `LEFT OUTER JOIN` | 왼쪽 전체 + 오른쪽 일치 | 없으면 **NULL** |
| `RIGHT OUTER JOIN` | 오른쪽 전체 + 왼쪽 일치 | 없으면 **NULL** |
| `FULL OUTER JOIN` | 양쪽 전체 | 양쪽 모두 NULL 가능 |
| `SELF JOIN` | 동일 테이블 자기 참조 | **별칭(AS) 필수** |

### 뷰 (VIEW) ★시험★

```sql
CREATE VIEW 뷰이름 AS SELECT ... FROM ... WHERE ...;
DROP VIEW 뷰이름;
```

**뷰의 특징:**
- 가상 테이블 — 실제 데이터 저장 안 함, 정의만 저장
- 장점: 보안, 논리적 독립성, 작업 단순화
- **인덱스 없음** ← 시험 함정

**뷰에 INSERT 불가한 경우:**
- 뷰에 없는 컬럼이 NOT NULL / PK
- 조인 뷰, 그룹 뷰(GROUP BY / 집계함수), DISTINCT, 계산 컬럼 포함

---

## 4~6강 암기 요약표

| 강 | 핵심 암기 포인트 |
|----|----------------|
| 4강 | DDL 3개 (CREATE/ALTER/DROP), 제약조건 종류 |
| 5강 | DML CRUD 문법, SELECT 실행 순서, WHERE 연산자, 집계함수 |
| 6강 | 조인 6종류, 서브쿼리 4연산자, 뷰 특징 (인덱스 없음) |

### 대표 시험 문제 패턴

- "DDL과 DML의 차이를 설명하라" → DDL: 구조 정의, DML: 데이터 조작
- "GROUP BY와 HAVING의 차이는?" → HAVING은 그룹 결과에 조건
- "INNER JOIN과 OUTER JOIN의 차이는?" → OUTER: 불일치 레코드 포함(NULL)
- "SELF JOIN에서 반드시 필요한 것은?" → **별칭(AS)**
- "뷰의 장점이 아닌 것은?" → **뷰 자체로 인덱스를 가짐** (뷰는 인덱스 없음)
