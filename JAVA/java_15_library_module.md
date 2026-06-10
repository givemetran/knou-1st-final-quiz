# ☕ 15강: 라이브러리와 모듈 (교재 14장)

## 1. 라이브러리 (Library)

### 개념

- **여러 프로그램에서 공통으로 사용될 수 있는 클래스와 인터페이스의 묶음**
- 유사한 클래스와 인터페이스는 묶어서 **패키지**로 구성됨
- 배포 형태: 여러 `.class` 파일을 묶어 압축한 **`.jar` 파일**

### 라이브러리 만들기

1. 자바 프로젝트 생성 (프로젝트 이름 예: `my_lib`)
      - `module-info.java` **체크 해제** (라이브러리는 모듈 방식이 아님)
2. 패키지 및 클래스 작성 (예: `pack_a` → `Member`, `pack_b` → `Student`)
3. `.jar` 저장용 `dist` 폴더 생성
4. 프로젝트 우클릭 → **Export... → JAR file** 선택 → `.class` 파일이 포함된 `.jar` 생성
      - 생성 위치 예: `my_lib\dist\my_lib.jar`

### 라이브러리 사용하기

1. 사용할 자바 프로젝트 생성 (예: `UseMyLibExample`)
      - `module-info.java` **체크 해제**
2. 라이브러리 추가: 프로젝트 우클릭 → **Build Path → Configure Build Path...**
      → **Java Build Path → Libraries → Classpath** → **Add External JARs...**
      - `Add External JARs...`: 외부(워크스페이스 밖)에서 받은 `.jar` 추가 시 사용
      - `Add JARs...`: 현재 워크스페이스 내에 있는 `.jar` 추가 시 사용
3. 이전에 만든 `my_lib.jar` 파일 선택 → **Apply and Close**
4. 코드에서 `import` 구문으로 라이브러리의 `public` 클래스 사용 가능

---

## 2. 모듈 (Module)

### 개념

- **자바 라이브러리의 업그레이드 버전** — Java 9부터 도입 (JPMS)
- 패키지가 클래스의 묶음이라면, **모듈은 패키지의 묶음**
- 관련 패키지를 묶어 모듈 단위로 **캡슐화**하고, 일부 패키지만 외부에 **선택적으로 공개**
- **기본적으로 모듈 내의 패키지는 외부(다른 모듈)에 공개되지 않음**
      - `public` 클래스도 `exports` 선언 없이는 외부에서 접근 불가

### 라이브러리 vs 모듈 비교

| 구분 | 라이브러리 | 모듈 |
|---|---|---|
| **개념** | 클래스와 인터페이스의 묶음 | 관련 패키지들을 캡슐화한 프로그램 단위 |
| **도입 시기** | 초기 자바부터 존재 | Java 9부터 (JPMS) |
| **배포 형태** | `.jar` 파일 | `.jar` 파일 (루트에 `module-info.java` 포함) |
| **접근 제어** | `public`이면 어디서든 접근 가능 | `exports` 선언 없으면 외부 접근 불가 |
| **추가 경로** | **Classpath** | **Modulepath** |
| **설정 파일** | 없음 | `module-info.java` (모듈 디스크립터) |

### 모듈 정의: `module-info.java`

- **자바 모듈 프로젝트**의 `src` 폴더에 위치 (배포 시 `.jar` 루트 폴더에 위치)
- **모듈 디스크립터(module descriptor)** 파일이라고도 함
- 모듈의 이름, 의존하는 모듈(`requires`), 공개할 패키지(`exports`)를 명시

#### 모듈 지시어 (키워드)

| 키워드 | 대상 | 설명 |
|---|---|---|
| `exports` | **패키지명** | 해당 패키지를 외부 모듈에서 사용할 수 있도록 공개(노출) |
| `requires` | **모듈명** | 다른 모듈이 제공(`exports`)하는 패키지를 사용(의존)하겠다고 선언 |
| `requires transitive` | **모듈명** | 현재 모듈을 사용하는 다른 모듈에게도 의존성을 자동으로 전파(전이) |

!!! warning "exports vs requires 대상 주의"
    - `exports` 뒤에는 **패키지명**이 온다.
    - `requires` 뒤에는 **모듈명**이 온다.

#### 기본 문법 예시

```java
// 모듈 A: 패키지를 공개하는 제공자
module my_mod_a {
    exports pack_a;  // pack_a 패키지를 외부에 공개
    exports pack_b;
}

// 모듈 B: 다른 모듈을 사용하는 소비자
module my_mod_b {
    requires my_mod_a;  // my_mod_a 모듈에 의존(사용) 선언
}
```

### 모듈을 제공하는 프로젝트 생성

1. 자바 프로젝트 생성 시 **`module-info.java` 체크** (모듈 방식)
2. 패키지 및 클래스 작성
      - 예) `my_mod_a`: `pack_a` → `Member`, `pack_b` → `Student`
      - 예) `my_mod_b`: `pack_c` → `Triangle`, `pack_d` → `Circle`
3. 각 모듈의 `module-info.java`에 `exports` 선언

### 모듈을 사용하는 프로젝트 생성

1. 자바 프로젝트 생성 시 **`module-info.java` 체크**
2. **Build Path → Configure Build Path... → Projects → Modulepath → Add**
      - ⚠️ 모듈은 **Classpath가 아닌 Modulepath**에 추가해야 함
3. 사용할 모듈 프로젝트 선택 후 `Apply`
4. `module-info.java`에 `requires` 선언 후 `import` 가능

#### 3개 모듈 구성 예시

```java
// my_mod_a 의 module-info.java
module my_mod_a {
    exports pack_a;
    exports pack_b;
}

// my_mod_b 의 module-info.java
module my_mod_b {
    exports pack_c;
    exports pack_d;
}

// MyProject 의 module-info.java (사용하는 쪽)
module MyProject {
    requires my_mod_a;
    requires my_mod_b;
}
```

### 모듈 간의 의존 관계

#### `requires` — 단순 의존

```
MyProject → my_mod_a (requires)
MyProject → my_mod_b (requires)
```

- `MyProject`는 `my_mod_a`와 `my_mod_b`가 공개한 패키지를 직접 사용 가능

#### `requires transitive` — 의존성 전이

```java
// my_mod_a 의 module-info.java
module my_mod_a {
    exports pack_a;
    exports pack_b;
    requires transitive my_mod_b;  // 의존성 전파 선언
}

// MyProject 의 module-info.java
module MyProject {
    requires my_mod_a;  // my_mod_b를 직접 requires 하지 않아도 됨
}
```

- `my_mod_a`가 `my_mod_b`를 `requires transitive`하면, `my_mod_a`를 사용하는 `MyProject`는 `my_mod_b`를 직접 `requires` 하지 않아도 `pack_c`, `pack_d`를 사용 가능
- **즉, 의존 관계가 자동으로 전파(전이)됨**

---

## 3. Java 표준 모듈

### 개요

- Java 9부터 자바 표준 라이브러리 전체가 모듈화됨
- `java.xxx` 형태의 모듈을 **표준 모듈** 또는 **플랫폼 모듈**이라 함

### `java.base` 모듈 — 핵심

- 자바 플랫폼에서 **가장 기본이 되는 모듈**
- 어떤 모듈에도 의존하지 않음 (다른 모든 모듈은 `java.base`에 의존)
- **`requires java.base;` 선언 없이도 자동으로 사용 가능** (유일한 예외)
- 포함 패키지: `java.lang`, `java.math`, `java.net`, `java.io`, `java.nio`, `java.util` 등
      - `java.lang`은 `import` 없이도 사용 가능

### 그 외 표준 모듈

- `java.base` 외의 표준 모듈은 `module-info.java`에 **반드시 `requires` 선언 필요**
- 예: `java.sql` 모듈
      - `java.sql` 패키지(JDBC API)는 `java.sql` **모듈**에서 `exports`하고 있음
      - 따라서 JDBC 사용 시 반드시 `module-info.java`에 `requires java.sql;` 추가 필요

```java
// module-info.java
module com.example.app {
    requires java.sql;  // 이 선언이 있어야 import java.sql.*; 사용 가능
}
```

---

## 4. 시험 출제 포인트

!!! tip "핵심 암기 포인트"

    1. **경로 구분**: 라이브러리(`.jar`) → **Classpath** / 모듈 프로젝트 → **Modulepath**
    2. **지시어 대상**: `exports` 뒤 → **패키지명** / `requires` 뒤 → **모듈명**
    3. **접근 제어 강화**: 모듈에서는 `public`이어도 `exports` 없으면 외부 접근 불가
    4. **`java.base`의 특수성**: 유일하게 `requires` 없이 사용 가능한 표준 모듈
    5. **`requires transitive`**: A가 B를 `requires transitive`하면, A를 사용하는 C는 B를 직접 `requires` 하지 않아도 B를 사용 가능

---

## 5. 실습 주의사항

!!! warning "프로젝트 생성 시 `module-info.java` 옵션"

    | 방식 | `module-info.java` 생성 여부 |
    |---|---|
    | Java 8 이전 라이브러리 방식 | ❌ **체크 해제** |
    | Java 9 이후 모듈 방식 | ✅ **체크** |

    잘못 설정하면 컴파일 오류 발생!

!!! danger "JDBC 사용 시 흔한 실수 (매우 중요)"

    모듈 프로젝트에서 `import java.sql.*;`만 추가하면 오류 발생!

    **원인**: `java.sql` 패키지는 `java.base`가 아닌 `java.sql` 모듈에 속함

    **해결**: `module-info.java`에 반드시 추가
    ```java
    module com.example.app {
        requires java.sql;
    }
    ```

---

## 6. 퀴즈

??? question "Q1. `.jar` 형식 라이브러리를 사용할 때 추가해야 하는 경로는?"

    **정답: Classpath**

    전통적인 `.jar` 라이브러리는 Java Build Path → Libraries → **Classpath**에 `Add External JARs`로 추가.
    모듈 방식의 프로젝트는 **Modulepath**에 추가해야 하며, 이 둘은 반드시 구분해야 함.

??? question "Q2. `requires` 선언 없이 사용 가능한 Java 표준 모듈은?"

    **정답: `java.base`**

    `java.base`는 모든 자바 모듈의 기반이 되는 핵심 모듈로, 자동으로 포함됨.
    참고로 `java.lang`은 모듈명이 아닌 `java.base` 안에 포함된 **패키지명**임에 주의.

??? question "Q3. `java.sql` 패키지를 사용하는 모듈 프로젝트의 `module-info.java`에 작성할 내용은?"

    **정답: `requires java.sql;`**

    ```java
    module com.mymodule.app {
        requires java.sql;
    }
    ```

    - 외부 모듈의 기능을 사용하려면 `requires` 키워드 사용
    - `requires` 뒤에는 패키지명이 아닌 **모듈명** (`java.sql`)을 명시
    - 이 선언이 있어야 코드에서 `import java.sql.*;` 사용 가능
