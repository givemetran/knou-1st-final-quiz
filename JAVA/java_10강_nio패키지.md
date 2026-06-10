# 10강 — `java.nio` 패키지의 활용

> 교재 9장 대응 | 담당: 컴퓨터과학과 김희천 교수

---

## 1. `java.nio` 패키지 개요

**NIO(New Input Output)** — 기존 `java.io` 패키지를 개선한 새로운 입출력 패키지.  
JDK 7부터 파일 I/O를 더욱 강화한 **NIO2**도 등장.

### 주요 서브패키지 및 핵심 클래스

| 패키지 / 클래스 | 역할 |
|---|---|
| `java.nio.file` | `Path`, `Files`, `WatchService` 등 파일 시스템 API |
| `java.nio.channels` | `FileChannel`, `AsynchronousFileChannel` 등 채널 API |
| `java.nio.charset` | 문자 인코딩/디코딩 (`Charset`) |

### `java.io` vs `java.nio` 비교

| 구분 | `java.io` (Stream I/O) | `java.nio` (Channel I/O) |
|---|---|---|
| 입출력 단위 | 1바이트 / 1문자 단위 | **버퍼(Buffer) 단위** |
| 방향성 | 단방향 (입력/출력 스트림 분리) | **양방향** (입출력 동시 수행) |
| 블로킹 여부 | 블로킹(Blocking) 방식 | 동기 및 **비동기(Non-blocking)** 지원 |
| 스레드 안전성 | 별도 동기화 필요 | 멀티 스레드 환경에서 안전하게 설계 |

---

## 2. `Path` 인터페이스

`java.nio.file` 패키지에 존재하며, 기존 `java.io.File` 클래스를 대체.

- 파일시스템에 존재하는 **파일이나 디렉터리의 경로**를 표현 (절대/상대 경로 모두 가능)
- 경로의 생성·비교·정보 추출·요소 조작 기능 제공
- 실제 파일 조작(생성, 읽기, 쓰기, 복사, 이동 등)은 **`Files` 클래스의 static 메소드**를 통해 수행

!!! warning "핵심 주의사항"
    `Paths.get()`으로 Path 객체를 생성해도 **실제 파일이 존재하는 것은 아님**.  
    논리적인 경로 객체를 만들 뿐이며, 실제 파일 생성은 `Files.createFile()` 또는 `FileChannel.open(..., StandardOpenOption.CREATE)`을 사용해야 함.

### Path 객체 생성

```java
Path path = Paths.get("C:\\windows\\system32\\drivers\\etc\\hosts");
```

### `Path` 인터페이스 주요 메소드

| 메소드 | 반환 타입 | 설명 |
|---|---|---|
| `compareTo(Path other)` | `int` | 두 경로를 비교하여 같으면 0 반환 |
| `getFileName()` | `Path` | 디렉터리 또는 파일의 이름을 Path 객체로 반환 |
| `getFileSystem()` | `FileSystem` | Path 객체를 만들어 준 FileSystem 객체 반환 |
| `getName(int index)` | `Path` | 경로에서 index에 해당하는 이름을 Path 객체로 반환 |
| `getNameCount()` | `int` | 경로에 포함된 원소의 개수 반환 |
| `getParent()` | `Path` | 부모 경로를 Path 객체로 반환 |
| `getRoot()` | `Path` | 루트 디렉터리를 Path 객체로 반환 |
| `iterator()` | `Iterator<Path>` | 경로에 존재하는 모든 디렉터리·파일 이름을 Iterator로 반환 |
| `toFile()` | `File` | Path 객체를 File 객체로 변환하여 반환 |
| `toString()` | `String` | Path 객체를 문자열로 변환하여 반환 |

### Path 사용 예제 ([소스 9-1])

```java
import java.util.*;
import java.nio.file.*;

public class Main {
    public static void main(String args[]) {
        try {
            Path path = Paths.get("C:\\windows\\system32\\drivers\\etc\\hosts");
            System.out.println("파일 이름 : " + path.getFileName());       // hosts
            System.out.println("상위 폴더 : " + path.getParent().getFileName()); // etc
            System.out.println("경로 길이 : " + path.getNameCount());      // 5

            // for 루프로 각 경로 요소 출력
            for (int i = 0; i < path.getNameCount(); i++)
                System.out.print(path.getName(i) + "\\");
            // → windows\system32\drivers\etc\hosts\

            // Iterator로도 동일하게 순회 가능
            Iterator<Path> it = path.iterator();
            while (it.hasNext())
                System.out.print(it.next().getFileName() + "\\");
        } catch (Exception e) {
            System.out.println(e);
        }
    }
}
```

---

## 3. `FileSystem` 클래스와 `FileStore` 클래스

### `FileSystem` 클래스

파일 시스템에 대한 인터페이스를 제공.

| 메소드 | 설명 |
|---|---|
| `FileSystems.getDefault()` | 현재 기본 파일 시스템 반환 |
| `getFileStores()` | `Iterable<FileStore>` — 하나 이상의 파일 스토어(파티션/볼륨) 목록 반환 |
| `newWatchService()` | `WatchService` 객체 생성 |

### `FileStore` 클래스

저장소(파티션 또는 볼륨)를 표현.

| 메소드 | 설명 |
|---|---|
| `name()` | 드라이브 이름 반환 |
| `type()` | 파일시스템 유형 반환 (예: NTFS) |
| `getTotalSpace()` | 전체 공간 (bytes) |
| `getUnallocatedSpace()` | 할당되지 않은(사용 가능한) 공간 (bytes) |
| `getUsableSpace()` | 실제 사용 가능 공간 (bytes) |

### FileSystem/FileStore 사용 예제 ([소스 9-2])

```java
import java.nio.file.*;

public class Main {
    public static void main(String args[]) throws Exception {
        FileSystem fs = FileSystems.getDefault();
        for (FileStore store : fs.getFileStores()) {
            System.out.println("드라이브 이름 : " + store.name());
            System.out.println("파일시스템 : " + store.type());
            long total = store.getTotalSpace();
            long free  = store.getUnallocatedSpace();
            System.out.println("전체 공간 : " + total + " bytes");
            System.out.println("사용 중인 공간 : " + (total - free) + " bytes");
            System.out.println("사용 가능한 공간 : " + free + " bytes");
        }
    }
}
```

---

## 4. `Files` 클래스

파일 조작 기능을 제공하는 **static 메소드** 모음. 메소드는 모두 **Path 객체를 인자**로 받아 작업.

### 주요 메소드

| 메소드 | 설명 |
|---|---|
| `byte[] readAllBytes(Path)` | 파일 전체 내용을 byte 배열로 읽기 |
| `Path write(Path, byte[])` | byte 배열을 파일에 쓰기 |
| `boolean isDirectory(Path)` | 디렉터리 여부 확인 |
| `boolean isRegularFile(Path)` | 일반 파일 여부 확인 |
| `Path createFile(Path)` | 파일 생성 |
| `Path createDirectory(Path)` | 디렉터리 생성 |
| `Path createDirectories(Path)` | 중간 경로 포함 디렉터리 전체 생성 |
| `void delete(Path)` | 파일/디렉터리 삭제 |
| `Path copy(Path, Path)` | 파일 복사 |
| `Path move(Path, Path)` | 파일 이동 |
| `long size(Path)` | 파일 크기 (bytes) |
| `UserPrincipal getOwner(Path)` | 파일 소유자 정보 |
| `DirectoryStream<Path> newDirectoryStream(Path)` | 디렉터리 내 항목 순회용 스트림 |

!!! warning "예외 처리 필수"
    `Files` 클래스를 이용한 조작은 부모 디렉터리가 없거나, 디렉터리가 비어있지 않은 경우 등 다양한 이유로 `IOException`이 발생할 수 있으므로 반드시 예외 처리 필요.

### Files 사용 예제 ([소스 9-4]) — 디렉터리 내용 확인

```java
import java.nio.file.*;

public class Main {
    public static void main(String args[]) throws Exception {
        Path path = Paths.get("C:\\Java");
        DirectoryStream<Path> ds = Files.newDirectoryStream(path);
        for (Path p : ds) {
            if (Files.isDirectory(p)) {
                System.out.println("[디렉터리] " + p.getFileName());
            } else {
                System.out.print("[파일] " + p.getFileName());
                System.out.println(" (" + Files.size(p) + ")");
            }
        }
    }
}
```

---

## 5. 버퍼 (Buffer)

데이터 생산자와 소비자 간의 속도 차이로 인한 **지연 현상을 방지**하는 데이터 보관소.

- 프로그램은 버퍼로부터 데이터를 읽고(입력), 버퍼로 데이터를 출력함
- `Buffer`는 **추상 클래스**로 `java.nio` 패키지에 존재
- `boolean`을 제외한 모든 기본형에 대해 서브 클래스가 존재

### Buffer 서브 클래스 종류

`ByteBuffer`, `CharBuffer`, `DoubleBuffer`, `FloatBuffer`, `IntBuffer`, `LongBuffer`, `ShortBuffer`

### 버퍼 생성 방법

```java
// 1. allocate — JVM 힙 메모리에 버퍼 할당
Buffer buffer = ByteBuffer.allocate(1024 * 1024);

// 2. wrap — 기존 배열을 버퍼로 래핑
byte[] barray = new byte[100];
Buffer bbuffer = ByteBuffer.wrap(barray);
```

### 버퍼의 4가지 핵심 속성

> 불변 조건: **`0 <= mark <= position <= limit <= capacity`**

| 속성 | 설명 |
|---|---|
| **capacity** | 버퍼의 전체 크기(데이터 최대 개수). 생성 시 정해지며 변경 불가 |
| **position** | 현재 읽기/쓰기가 적용되는 위치 (초기값: 0). `position <= limit` |
| **limit** | 읽거나 쓸 수 없는 최초의 위치 (유효 데이터의 끝 + 1). `limit <= capacity` |
| **mark** | `reset()` 호출 시 `position`이 돌아갈 위치를 기억하는 마커 |

### `Buffer` 클래스 주요 메소드

| 메소드 | 설명 |
|---|---|
| `mark()` | mark를 현재 position 값으로 설정 |
| `reset()` | position을 mark 값으로 되돌림 |
| `rewind()` | position을 0으로 바꾸고 mark 삭제. **처음부터 다시 읽기** 준비 |
| `flip()` | limit을 현재 position으로, position을 0으로 변경. **쓰기 → 읽기 모드 전환** |
| `clear()` | 버퍼를 초기 상태로 복원. limit = capacity, position = 0. **새 쓰기 준비** |
| `capacity()` | 현재 capacity 값 반환 |
| `position()` | 현재 position 값 반환 |
| `limit()` | 현재 limit 값 반환 |

!!! tip "`flip()`은 왜 필요한가?"
    버퍼에 데이터를 쓴 후 그대로 읽으면 position이 끝을 가리켜 읽을 데이터가 없다.  
    `flip()`을 호출해야 limit이 실제 데이터 끝으로 설정되고 position이 0으로 돌아와 정상적으로 읽을 수 있음.

### 버퍼 읽기/쓰기 메소드 (ByteBuffer 기준)

**상대적 읽기/쓰기** — 현재 position에서 수행하며, 읽거나 쓴 만큼 position이 증가

```java
byte get()                  // 현재 position에서 1바이트 읽기
ByteBuffer get(byte[] dst)  // 배열 크기만큼 읽기
ByteBuffer put(byte b)      // 현재 position에 1바이트 쓰기
ByteBuffer put(byte[] src)  // 배열 전체 쓰기
```

**절대적 읽기/쓰기** — index를 직접 지정하며, position 값에 영향 없음

```java
byte get(int index)               // index 위치에서 읽기
ByteBuffer put(int index, byte b) // index 위치에 쓰기
```

---

## 6. `FileChannel` 클래스

`java.io` 패키지의 파일 관련 입출력 스트림을 대체하는 클래스. `java.nio.channels` 패키지에 존재.

- 파일에 대한 **읽기와 쓰기를 하나의 클래스에서 모두 제공** (양방향)
- **멀티 스레드 환경에서도 안전**하게 사용 가능
- `FileChannelReader`, `FileChannelWriter` 같은 별도 클래스는 **존재하지 않음**

### FileChannel 객체 생성

```java
// 방법 1: FileChannel.open() — 권장
FileChannel fc = FileChannel.open(path, StandardOpenOption.READ);
FileChannel fc = FileChannel.open(path, StandardOpenOption.CREATE, StandardOpenOption.WRITE);

// 방법 2: 기존 스트림 객체에서 getChannel()
FileChannel fc = new FileInputStream("path").getChannel();
FileChannel fc = new FileOutputStream("path").getChannel();
FileChannel fc = new RandomAccessFile("path", "rw").getChannel();
```

**`StandardOpenOption` 주요 옵션**

| 옵션 | 설명 |
|---|---|
| `READ` | 읽기 전용으로 열기 (open() 옵션 생략 시 기본값) |
| `WRITE` | 쓰기 가능하게 열기 |
| `CREATE` | 파일이 없으면 생성, 있으면 기존 파일 사용 |
| `APPEND` | 기존 내용 뒤에 추가 |

### 읽기/쓰기 메소드

```java
int write(ByteBuffer src)   // 버퍼 → 파일 (쓰기)
int read(ByteBuffer dst)    // 파일 → 버퍼 (읽기), 파일 끝이면 -1 반환
```

### FileChannel 파일 쓰기 예제 ([소스 9-13])

```java
// 문자열 → charset 인코딩 → ByteBuffer → fileChannel.write()
Charset charset = Charset.defaultCharset();
FileChannel fileChannel = FileChannel.open(path,
        StandardOpenOption.CREATE, StandardOpenOption.WRITE);

for (String line : data) {
    ByteBuffer buffer = charset.encode(line);   // String → ByteBuffer
    fileChannel.write(buffer);
}
fileChannel.close();
```

### FileChannel 파일 읽기 예제 ([소스 9-14])

```java
// fileChannel.read() → flip() → charset 디코딩 → clear() 반복
FileChannel fileChannel = FileChannel.open(path, StandardOpenOption.READ);
ByteBuffer buffer = ByteBuffer.allocate(1024 * 1024);
Charset charset = Charset.defaultCharset();
StringBuffer sb = new StringBuffer();
int byteCount;

while ((byteCount = fileChannel.read(buffer)) >= 0) {
    buffer.flip();                        // 쓰기 → 읽기 모드 전환
    sb.append(charset.decode(buffer));    // ByteBuffer → String
    buffer.clear();                       // 버퍼 초기화 후 다음 읽기 준비
}
System.out.println(sb);
fileChannel.close();
```

!!! tip "인코딩/디코딩 규칙"
    FileChannel은 **바이트 단위(ByteBuffer)**로 통신.  
    문자열 → 파일 쓰기: `Charset.encode()` 사용  
    파일 → 문자열 읽기: `Charset.decode()` 사용  
    이를 생략하면 한글 등 멀티바이트 문자가 깨짐.

---

## 7. `WatchService` 인터페이스

특정 디렉터리 내의 파일 **생성(CREATE), 삭제(DELETE), 수정(MODIFY)** 이벤트를 감시(모니터링)하는 서비스.  
`java.nio.file` 패키지에 존재.

- 감시 대상은 `Watchable` 객체로, `register()` 메소드를 사용하여 등록
- 디렉터리를 표현하는 **Path 객체의 변화**를 감지 (디렉터리 내 파일/서브 디렉터리의 생성·삭제·수정)

### 감시 절차 전체 흐름

```
① WatchService 생성
② 감시할 디렉터리(Path) 등록
③ while(true) 루프에서 take()로 이벤트 대기 (Blocking)
④ 이벤트 발생 → WatchKey 반환
⑤ key.pollEvents()로 WatchEvent 목록 처리
⑥ key.reset()으로 다음 이벤트 감시 상태 복귀
```

### 단계별 코드

**① WatchService 생성**

```java
WatchService ws = FileSystems.getDefault().newWatchService();
```

**② 디렉터리 등록**

```java
Path path = Paths.get("c:\\java\\temp");
path.register(ws,
    StandardWatchEventKinds.ENTRY_CREATE,
    StandardWatchEventKinds.ENTRY_DELETE,
    StandardWatchEventKinds.ENTRY_MODIFY);
```

**③~⑥ 이벤트 대기 및 처리**

```java
while (true) {
    WatchKey key = ws.take();   // 이벤트 발생까지 블로킹 대기 → WatchKey 반환

    for (WatchEvent<?> event : key.pollEvents()) {
        WatchEvent.Kind k = event.kind();    // 이벤트 종류
        Path p = (Path) event.context();     // 이벤트가 발생한 파일 이름

        if (k == StandardWatchEventKinds.ENTRY_CREATE)
            System.out.println("File " + p.getFileName() + " is created.");
        else if (k == StandardWatchEventKinds.ENTRY_DELETE)
            System.out.println("File " + p.getFileName() + " is deleted.");
        else if (k == StandardWatchEventKinds.ENTRY_MODIFY)
            System.out.println("File " + p.getFileName() + " is modified.");
    }

    boolean valid = key.reset();  // 계속 감시하기 위해 초기화
    if (!valid) break;            // 감시 대상이 유효하지 않으면 종료
}
```

### `WatchKey`란?

이벤트가 발생했을 때 `take()`가 반환하는 객체.

| WatchKey가 담고 있는 정보 | 설명 |
|---|---|
| 감시 상태 | 현재 WatchKey가 유효한지 여부 |
| 감시 대상 디렉터리 | 어느 디렉터리에서 이벤트가 발생했는지 |
| 이벤트 목록 | `pollEvents()`로 꺼낼 수 있는 `WatchEvent` 리스트 |

!!! warning "take() vs pollEvents() 반환 타입 구분"
    - `ws.take()` → **`WatchKey`** 반환 (이벤트 묶음)  
    - `key.pollEvents()` → **`List<WatchEvent<?>>`** 반환 (개별 이벤트)  
    - 한 번에 여러 이벤트가 발생할 수 있으므로 WatchKey는 이벤트 목록을 가짐

!!! tip "WatchService는 무한 루프"
    서버처럼 계속해서 디렉터리를 감시해야 하므로 `while(true)` 루프 내에서 `take()` 메소드로 Blocking 상태를 유지하며 이벤트를 기다림.  
    처리 후 반드시 `key.reset()`을 호출해야 다음 이벤트를 계속 감시할 수 있음.

---

## 8. 시험 출제 포인트 🎯

**1. Path vs Files 역할 구분**

- 경로 정보 추출 및 조작 → **`Path`**
- 실제 파일 생성·삭제·속성 읽기·물리적 I/O → **`Files`**

**2. 버퍼 속성 변화 (특히 `flip()`)**

- 버퍼에 데이터 쓴 후 → 파일/채널로 읽어내기 전 → 반드시 `flip()` 호출
- `flip()`: limit ← position, position ← 0

**3. FileChannel 특징**

- 스트림과 달리 양방향이며, 버퍼 단위로 입출력
- `FileChannelReader` / `FileChannelWriter` 같은 별도 클래스는 **존재하지 않음**
- `open()` 호출 시 옵션 생략 → 기본적으로 읽기 전용(`READ`)으로 열림

**4. WatchService 동작 흐름 및 반환 객체**

- `take()` 반환 → **`WatchKey`** (WatchEvent가 아님!)
- `WatchKey.pollEvents()` 호출 → **`WatchEvent` 목록** 획득
- 처리 후 `key.reset()` 호출 필수

---

## 9. 퀴즈 📝

**Q1. Path 인터페이스에 관한 설명 중 잘못된 것은?**

1. `java.io.File` 클래스를 대체할 수 있다
2. 파일시스템에 존재하는 파일 또는 디렉터리의 경로를 표현한다
3. 경로의 생성, 비교, 조작, 요소 조회 기능을 제공한다
4. **파일 내용의 읽기와 쓰기 기능을 제공한다** ← 오답

??? note "해설"
    Path 인터페이스는 파일·디렉터리의 **경로**를 논리적으로 표현하고 조작하는 기능만 제공.  
    실제 파일 내용 읽기/쓰기, 생성, 삭제 등의 물리적 조작은 **`Files` 클래스의 static 메소드**를 사용해야 함.

---

**Q2. FileChannel 클래스에 관한 설명으로 틀린 것은?**

1. `java.io` 패키지의 파일 관련 스트림 클래스를 대체하기 위한 클래스이다
2. `FileChannel.open(path)`으로 객체 생성을 하면 해당 파일을 읽기용으로 열게 된다
3. **파일 입력을 위해 FileChannelReader, 파일 출력을 위해 FileChannelWriter를 사용한다** ← 오답
4. 멀티 스레드 환경에서도 안전하게 사용할 수 있게 설계되었다

??? note "해설"
    FileChannel은 기존 스트림(입/출력 분리)과 달리 하나의 클래스에서 `read()`, `write()` **모두를 지원**하는 양방향 채널.  
    `FileChannelReader`나 `FileChannelWriter` 같은 별도 클래스는 존재하지 않음.

---

**Q3. (서술형) WatchService를 이용해 디렉터리를 감시할 때, `take()` 메소드가 반환하는 `WatchKey`에 대해 설명하라.**

??? note "모범 답안"
    `WatchKey`는 감시 대상 디렉터리에서 이벤트가 발생했을 때 `take()`가 반환하는 객체로,  
    **감시 상태**, **감시 대상 디렉터리 정보**, **발생한 이벤트 목록**을 포함하고 있다.  
    
    한 번에 여러 이벤트가 동시에 발생할 수 있으므로 WatchKey는 단일 이벤트가 아닌 이벤트의 **목록**을 가짐.  
    `WatchKey.pollEvents()`를 호출하면 `WatchEvent` 객체들의 리스트를 얻을 수 있으며,  
    향상된 for문 등을 이용해 개별 이벤트를 처리 후 반드시 `reset()`을 호출해야 다음 이벤트를 계속 감시할 수 있다.
