# 9강. 저장 객체 (Stored Object) — 심층 분석

> **학습 목표:** SQL의 한계 이해 → 저장 객체 3종 특징 구분 → 변수/제어 구조 문법 숙지  
> ⭐ = 퀴즈 출제 포인트 / 💡 = 강사 팁 / ⚠️ = 함정 주의

---

## 1. 등장 배경: SQL의 한계

| 구분 | SQL (비절차적) | SQL/PSM (절차적 확장) |
|------|--------------|----------------------|
| **방식** | 목표만 명시, 절차는 DBMS가 결정 | IF, WHILE 등 절차적 흐름 직접 제어 |
| **장점** | 가독성 높음, 오류 적음 | 복잡한 비즈니스 로직 구현 가능 |
| **단점** | 복잡한 로직·디버깅·성능 최적화 한계 | 디버깅 환경 미지원, 서버 부하 |

> 💡 **비유:** 매달 조금씩만 바뀌는 보고서 템플릿을 미리 만들어두는 것 = 저장 객체

---

## 2. 저장 객체의 장단점

| 장점 | 단점 |
|------|------|
| 네트워크 전송 효율 향상 (클라이언트-서버 트래픽 감소) | DB 서버 메모리·CPU 부하 증가 |
| 실행 속도 향상 (컴파일 후 캐시 저장) | IDE 디버깅 환경 미지원 |
| 모듈화 → 작업 단위별 권한 부여 가능 | |
| 보안성 향상 | |

---

## 3. 저장 객체 3대장 비교

| 구분 | 저장 프로시저 | 함수 | 트리거 |
|------|-------------|------|--------|
| **목적** | 복잡한 비즈니스 로직 일괄 처리 | 특정 계산 후 결과값 반환 | 데이터 변경 시 자동 연쇄 작업 |
| **호출 방법** | `CALL 프로시저명()` | `SELECT 함수명()` | 이벤트 발생 시 **자동 실행** |
| **매개변수** | IN / OUT / INOUT 모두 가능 | **IN만 가능** | 없음 |
| **결과 반환** | OUT 매개변수로 반환 (RETURN 없음) | RETURN으로 단일 값 반환 (필수) | 반환값 없음 |
| **특징** | 내부에서 다른 프로시저 호출 가능 | RETURNS 데이터타입 사전 정의 필수 | 무결성·일관성 자동 유지 |

> ⭐ **자주 나오는 함정:** 함수는 OUT 매개변수 사용 불가, 반드시 RETURN으로만 반환

---

## 4. 저장 프로시저 (Stored Procedure)

### 기본 구조

```sql
DELIMITER $$

CREATE PROCEDURE 프로시저명(
    IN  param1 INT,        -- 입력값
    OUT result VARCHAR(50) -- 출력값
)
BEGIN
    DECLARE local_var INT DEFAULT 0;   -- 로컬 변수 선언
    SET local_var = param1 * 2;
    SELECT name INTO result
    FROM student
    WHERE id = local_var;
END $$

DELIMITER ;

-- 호출
CALL 프로시저명(1, @output);
SELECT @output;
```

### 매개변수 타입

| 타입 | 방향 | 설명 |
|------|------|------|
| `IN` | 외부 → 프로시저 | 입력값 전달 (기본값) |
| `OUT` | 프로시저 → 외부 | 결과값 반환 |
| `INOUT` | 양방향 | 입력받아 수정 후 반환 |

> ⭐ **DELIMITER 변경이 필수인 이유:**  
> 프로시저 내부 SQL문의 `;`와 CREATE 구문 종료를 구분하기 위해  
> `DELIMITER $$` → 내부 작성 → `END $$` → `DELIMITER ;` 순서로 복구

---

## 5. 함수 (Function)

### 기본 구조

```sql
DELIMITER $$

CREATE FUNCTION 학점변환(score INT)
RETURNS VARCHAR(10)           -- 반환 타입 사전 정의 필수
BEGIN
    DECLARE grade VARCHAR(10);
    IF score >= 90 THEN SET grade = 'A';
    ELSEIF score >= 80 THEN SET grade = 'B';
    ELSE SET grade = 'F';
    END IF;
    RETURN grade;             -- RETURN 필수
END $$

DELIMITER ;

-- 호출 (SELECT 절에 포함)
SELECT 학번, 학점변환(점수) AS 등급 FROM 성적;
```

### 프로시저 vs 함수 핵심 차이

| | 프로시저 | 함수 |
|--|---------|------|
| 호출 | `CALL` 단독 | `SELECT` 절 내 포함 |
| 반환 | OUT 매개변수 | `RETURN` 키워드 |
| 매개변수 | IN/OUT/INOUT | IN만 |
| 용도 | 복잡한 처리 로직 | 레코드 단위 계산·변환 |

---

## 6. 트리거 (Trigger)

### 기본 구조

```sql
CREATE TRIGGER 학점_상한_체크
BEFORE UPDATE ON 성적          -- 시점: BEFORE / AFTER
FOR EACH ROW                   -- 행 단위 실행
BEGIN
    IF NEW.학점 > 3 THEN        -- NEW: 변경 후 값
        SET NEW.학점 = 3;
    END IF;
END;
```

### 시점 × 이벤트 조합

| | INSERT | UPDATE | DELETE |
|--|--------|--------|--------|
| **BEFORE** | 삽입 전 유효성 검사 | 수정 전 값 보정 | 삭제 전 조건 확인 |
| **AFTER** | 삽입 후 로그 기록 | 수정 후 연관 테이블 갱신 | 삭제 후 집계 갱신 |

### OLD vs NEW 키워드

| 키워드 | 사용 가능 이벤트 | 설명 |
|--------|----------------|------|
| `OLD` | UPDATE, DELETE | 변경되기 **전** 레코드 값 |
| `NEW` | INSERT, UPDATE | 변경된 **후** 레코드 값 |

> ⭐ **출제 예시:** "새롭게 업데이트될 학점이 3보다 크면 3으로 고정"  
> → `IF NEW.학점 > 3 THEN SET NEW.학점 = 3;`

> ⚠️ **트리거 주의사항:**
> - 트리거 내에서 **COMMIT, ROLLBACK 사용 불가**
> - 연쇄 반응(A→B→A 트리거) 발생 시 DB 셧다운 가능
> - 실무에서는 사용 최소화, 설계 신중하게

---

## 7. 변수와 제어 구조

### 변수 종류

| 종류 | 선언 방법 | 범위 |
|------|-----------|------|
| **로컬 변수** | `DECLARE 변수명 타입 DEFAULT 값` | 저장 객체 내부에서만 유효 |
| **사용자 정의 변수** | `@변수명` (선언 없이 사용) | 세션 전체에서 유효 |

### 값 할당 방법

```sql
-- SET으로 직접 할당
SET local_var = 10;
SET @user_var = '홍길동';

-- SELECT INTO로 조회값 할당
SELECT COUNT(*) INTO local_var FROM 학생;
```

### 제어 구조 문법

```sql
-- IF 문
IF 조건식 THEN
    SQL문;
ELSEIF 조건식 THEN
    SQL문;
ELSE
    SQL문;
END IF;

-- CASE 문
CASE 변수
    WHEN 값1 THEN SQL문;
    WHEN 값2 THEN SQL문;
    ELSE SQL문;
END CASE;

-- WHILE 문
WHILE 조건식 DO
    SQL문;
    LEAVE 레이블;    -- break 역할: 반복 완전 종료
    ITERATE 레이블;  -- continue 역할: 현재 구간 중단, 조건 재검사
END WHILE;
```

---

## ⭐ 퀴즈 오답 노트

### Q1. 저장 프로시저와 함수의 차이로 옳지 않은 것은?

```
① 프로시저는 CALL 문으로 호출한다
② 함수는 IN, OUT, INOUT 매개변수를 모두 사용할 수 있다  ← 정답
③ 함수는 반드시 RETURN으로 값을 반환해야 한다
④ 프로시저는 OUT 매개변수로 결과를 반환한다
```

**정답: ②**

> 함수는 **IN 타입만** 사용 가능. OUT, INOUT은 프로시저 전용

---

### Q2. 트리거에 대한 설명으로 옳은 것은?

```
① 트리거는 CALL 문으로 호출한다
② 트리거 내에서 COMMIT을 사용할 수 있다
③ OLD는 INSERT 이벤트에서 사용할 수 있다
④ BEFORE 트리거는 DML 실행 전에 발동한다  ← 정답
```

**정답: ④**

> - ① 트리거는 이벤트 발생 시 **자동 실행** (CALL 없음)  
> - ② 트리거 내 **COMMIT, ROLLBACK 사용 불가**  
> - ③ OLD는 **UPDATE, DELETE**에서만 사용 (INSERT는 이전 값 없음)

---

### Q3. 다음 트리거의 동작으로 옳은 것은?

```sql
CREATE TRIGGER check_grade
BEFORE UPDATE ON 성적
FOR EACH ROW
BEGIN
    IF NEW.학점 > 4.5 THEN
        SET NEW.학점 = 4.5;
    END IF;
END;
```

```
① UPDATE 후 학점이 4.5 초과면 4.5로 변경한다
② UPDATE 전 학점이 4.5 초과면 4.5로 고정한 뒤 UPDATE한다  ← 정답
③ DELETE 시 학점을 4.5로 초기화한다
④ 학점이 4.5 미만이면 UPDATE를 취소한다
```

**정답: ②**

> BEFORE UPDATE → DML 실행 **전** 발동  
> NEW.학점을 수정 → 수정된 값으로 UPDATE 진행

---

## 📋 9강 한눈에 정리

```
SQL (비절차적)
    ↓ 한계: IF/WHILE 불가, 복잡한 로직 구현 어려움
SQL/PSM (저장 객체)
    ├─ 저장 프로시저: CALL 호출, IN/OUT/INOUT, 복잡한 로직
    ├─ 함수:          SELECT 내 포함, IN만, RETURN 필수
    └─ 트리거:        자동 실행, OLD/NEW, 무결성 유지

공통 주의사항:
    • DELIMITER $$ 필수 (세미콜론 충돌 방지)
    • 상용 DBMS마다 문법 상이 → 개념 위주 학습
    • 트리거 내 COMMIT/ROLLBACK 불가
    • 트리거 연쇄 반응 → DB 셧다운 위험
```
