# 요약 4 — SQL 프로그래밍: 저장 객체 (9강)

> **암기** = 반드시 외울 것 / **이해** = 흐름 파악 / **★시험★** = 출제 가능성 높음

---

## 등장 배경: SQL의 한계

```
SQL (비절차적) → IF·WHILE 불가, 복잡한 로직 구현 어려움
        ↓
SQL/PSM (저장 객체) → 절차적 흐름 직접 제어
```

---

## 저장 객체 3대장 비교 ★시험★

| 구분 | 저장 프로시저 | 함수 | 트리거 |
|------|-------------|------|--------|
| **호출** | `CALL 프로시저명()` | `SELECT 함수명()` | **자동 실행** (이벤트) |
| **매개변수** | IN / OUT / INOUT | **IN만 가능** | 없음 |
| **반환** | OUT 매개변수 | **RETURN 필수** | 없음 |
| **용도** | 복잡한 비즈니스 로직 | 값 계산·변환 | 무결성·일관성 자동 유지 |

> **핵심 함정:** 함수는 OUT 매개변수 **불가**, 반드시 RETURN으로만 반환

---

## 저장 프로시저

```sql
DELIMITER $$
CREATE PROCEDURE 프로시저명(IN param1 INT, OUT result VARCHAR(50))
BEGIN
    DECLARE local_var INT DEFAULT 0;   -- 로컬 변수
    SET local_var = param1 * 2;
    SELECT name INTO result FROM student WHERE id = local_var;
END $$
DELIMITER ;

CALL 프로시저명(1, @output);
SELECT @output;
```

> **DELIMITER 필수 이유:** 내부 `;`와 CREATE 구문 종료를 구분

---

## 함수

```sql
DELIMITER $$
CREATE FUNCTION 학점변환(score INT)
RETURNS VARCHAR(10)          -- 반환 타입 사전 정의 필수
BEGIN
    DECLARE grade VARCHAR(10);
    IF score >= 90 THEN SET grade = 'A';
    ELSEIF score >= 80 THEN SET grade = 'B';
    ELSE SET grade = 'F';
    END IF;
    RETURN grade;             -- RETURN 필수
END $$
DELIMITER ;

SELECT 학번, 학점변환(점수) AS 등급 FROM 성적;
```

---

## 트리거 ★시험★

```sql
CREATE TRIGGER 학점_상한_체크
BEFORE UPDATE ON 성적
FOR EACH ROW
BEGIN
    IF NEW.학점 > 3 THEN
        SET NEW.학점 = 3;
    END IF;
END;
```

### 시점 × 이벤트 조합

| | INSERT | UPDATE | DELETE |
|--|--------|--------|--------|
| **BEFORE** | 삽입 전 검사 | 수정 전 값 보정 | 삭제 전 확인 |
| **AFTER** | 삽입 후 로그 | 수정 후 연관 갱신 | 삭제 후 집계 |

### OLD / NEW ★시험★

| 키워드 | 사용 가능 이벤트 | 설명 |
|--------|----------------|------|
| `OLD` | UPDATE, DELETE | 변경 **전** 값 |
| `NEW` | INSERT, UPDATE | 변경 **후** 값 |

> **함정:** INSERT에는 OLD 없음 (변경 전 값이 없음)

### 트리거 주의사항 ★시험★

- 트리거 내 **COMMIT, ROLLBACK 사용 불가**
- 연쇄 반응 (A→B→A 트리거) → DB 셧다운 가능
- 실무에서는 사용 최소화

---

## 변수와 제어 구조

### 변수 종류

| 종류 | 선언 | 범위 |
|------|------|------|
| 로컬 변수 | `DECLARE 변수명 타입 DEFAULT 값` | 저장 객체 내부 |
| 사용자 변수 | `@변수명` | 세션 전체 |

### 제어 구조 요약

```sql
IF 조건 THEN ... ELSEIF 조건 THEN ... ELSE ... END IF;

CASE 변수 WHEN 값1 THEN ... ELSE ... END CASE;

WHILE 조건 DO
    ...
    LEAVE 레이블;    -- break
    ITERATE 레이블;  -- continue
END WHILE;
```

---

## 9강 암기 요약표

| 구분 | 프로시저 | 함수 | 트리거 |
|------|---------|------|--------|
| 호출 | CALL | SELECT 내 | 자동 |
| 매개변수 | IN/OUT/INOUT | IN만 | 없음 |
| 반환 | OUT 파라미터 | RETURN | 없음 |
| COMMIT/ROLLBACK | 가능 | 가능 | **불가** |

### 대표 시험 문제 패턴

- "함수와 프로시저의 차이로 옳지 않은 것은?" → 함수는 IN/OUT/INOUT 모두 사용 가능 ← **틀림**
- "BEFORE UPDATE 트리거에서 NEW와 OLD의 차이는?" → NEW: 변경 후, OLD: 변경 전
- "트리거 내에서 사용할 수 없는 것은?" → **COMMIT, ROLLBACK**
- "트리거가 자동 실행되는 시점은?" → DML 이벤트 발생 시 (CALL 없음)
