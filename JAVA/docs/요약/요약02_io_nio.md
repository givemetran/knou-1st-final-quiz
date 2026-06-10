# 주제별 요약 02 — 입출력 스트림 (9강 java.io + 10강 java.nio)

> 시험 직전 빠른 복습용. 핵심만 압축.

---

## java.io 핵심 구분 [★★★]

### 클래스명 → 특성 판별

| 이름 패턴 | 처리 단위 | 용도 |
|-----------|-----------|------|
| `~InputStream` / `~OutputStream` | **바이트(1byte)** | 이진 파일, 이미지, 오디오 |
| `~Reader` / `~Writer` | **문자(2byte)** | 텍스트 파일, 한글 처리 |

### 기본 vs 보조 스트림

| 구분 | 자체 입출력 | 생성 방법 |
|------|:-----------:|-----------|
| **기본 스트림** | ✅ 가능 | 데이터 소스/목적지 경로를 직접 인자로 |
| **보조 스트림** | ❌ 불가 | 기본 스트림 객체를 생성자 인자로 받아야 함 |

```java
FileInputStream fis = new FileInputStream("text.txt");  // 기본
BufferedInputStream bis = new BufferedInputStream(fis); // 보조 (fis 감쌈)
```

---

## File 클래스 vs 스트림 [★★★]

!!! danger "핵심 오답 주의"
    `File` 클래스는 **입출력 메소드 없음** — 이름·경로·생성·삭제만 가능!

| 클래스 | 역할 |
|--------|------|
| `File` | 경로·정보 조회, 생성, 삭제 (내용 읽기/쓰기 ❌) |
| `FileInputStream`/`FileOutputStream` | **바이트** 단위 파일 입출력 |
| `FileReader`/`FileWriter` | **문자** 단위 파일 입출력 |
| `RandomAccessFile` | 임의 위치 접근 (`seek(pos)`) |

---

## RandomAccessFile [★★]

- 일반 스트림은 **순차 접근**만. `RandomAccessFile`은 **임의 위치 접근** 가능
- `seek(pos)` 로 파일 포인터 이동
- mode: `"r"` (읽기 전용) / `"rw"` (읽기+쓰기)

---

## 보조 스트림 핵심 [★★]

| 클래스 | 용도 |
|--------|------|
| `InputStreamReader` | **바이트 → 문자 변환** (한글 입력 시 필수) |
| `BufferedReader`/`BufferedWriter` | 버퍼링으로 성능 향상 |
| `DataInputStream`/`DataOutputStream` | 기본 자료형 단위 처리 |

### InputStreamReader [★★★]

```java
// 한글 입력을 위한 바이트→문자 변환
InputStreamReader isr = new InputStreamReader(System.in);
BufferedReader br = new BufferedReader(isr);
String line = br.readLine();
```

---

## EOF 처리 [★★]

```java
// read() 반환값이 -1이면 파일 끝(EOF)
while ((nData = is.read()) != -1) {
    os.write(nData);
}
```

---

## java.nio 핵심 구분 [★★★]

### java.io vs java.nio

| 구분 | java.io | java.nio |
|------|:-------:|:--------:|
| 입출력 단위 | 1바이트/1문자 | **버퍼** 단위 |
| 방향성 | 단방향 | **양방향** |
| 블로킹 | 블로킹 | **비동기** 지원 |

---

## Path vs Files 역할 구분 [★★★]

| 클래스/인터페이스 | 역할 |
|------------------|------|
| **`Path`** | 경로 표현, 정보 추출, 조작 (실제 파일 생성/삭제 ❌) |
| **`Files`** | 실제 파일 생성·삭제·읽기·쓰기·복사·이동 (static 메소드) |

---

## Buffer 핵심 속성 [★★★]

> 불변 조건: `0 <= mark <= position <= limit <= capacity`

| 메소드 | 동작 |
|--------|------|
| `flip()` | limit ← position, position ← 0 → **쓰기→읽기 모드 전환** |
| `clear()` | limit ← capacity, position ← 0 → **새 쓰기 준비** |
| `rewind()` | position ← 0 → **처음부터 다시 읽기** |

---

## FileChannel 핵심 [★★★]

- `java.io` 스트림을 대체하는 **양방향** 채널
- **`FileChannelReader` / `FileChannelWriter` 없음!**
- `open()` 시 옵션 생략 → **읽기 전용(`READ`)** 이 기본
- 문자열 처리: `Charset.encode()` (쓰기) / `Charset.decode()` (읽기)

---

## WatchService 핵심 [★★]

- 디렉터리의 파일 **생성/삭제/수정** 이벤트 감시
- `take()` → **`WatchKey`** 반환 (WatchEvent 아님!)
- `key.pollEvents()` → `WatchEvent` 목록 반환
- 처리 후 반드시 `key.reset()` 호출

---

## 오답 주의 패턴

- `File` 클래스로 파일 내용 읽기/쓰기 → **불가** (스트림 사용)
- `BufferedReader`는 `~Reader` → **문자 단위** (바이트 단위 아님)
- `Arrays.stream(배열)`은 컬렉션에서 사용 불가 → **`배열.stream()` 없음**
- `FileChannel` 별도 Reader/Writer 클래스 → **존재하지 않음**
