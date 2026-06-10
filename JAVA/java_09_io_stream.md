# 9강. java.io 패키지와 스트림

> 교재 8장 | 담당: 컴퓨터과학과 김희천 교수

---

## 1. 입출력 스트림 (I/O Stream)

### 스트림의 정의와 특성

- **스트림(Stream)**: 데이터 생산자(소스)와 소비자(목적지)를 프로그램과 논리적으로 연결하는 일련의 데이터 흐름
- 입력 스트림: 외부 → 프로그램 방향 (데이터 소스가 설정되어야 함)
- 출력 스트림: 프로그램 → 외부 방향 (데이터 목적지가 설정되어야 함)

**스트림의 특징**

- **단방향**: 입력과 출력이 분리되어 있음
- **순차적 접근**: 정해진 방향으로만 흐르고, 순서대로만 접근 가능 (임의 접근 불가 — `RandomAccessFile` 제외)
- 입출력 종류(파일, 주변 장치, 네트워크 소켓 등)에 상관없이 **동일한 방법**으로 프로그램 작성 가능
- 스트림 관련 클래스는 **`java.io` 패키지**에서 제공

---

## 2. 스트림의 분류

### 2-1. 처리 단위에 따른 분류

| 구분 | 처리 단위 | 최상위 추상 클래스 | 특징 |
|------|-----------|------------------|------|
| **바이트 스트림** | 1 byte | `InputStream` / `OutputStream` | 이미지·오디오 등 이진(binary) 파일에 적합 |
| **캐릭터 스트림** | 1 char (2 byte) | `Reader` / `Writer` | 텍스트 파일, 한글 처리에 적합 |

!!! tip "클래스 이름으로 판별하는 법"
    - 이름이 `~InputStream` / `~OutputStream` 으로 끝나면 → **바이트 단위**
    - 이름이 `~Reader` / `~Writer` 로 끝나면 → **문자(캐릭터) 단위**

### 2-2. 기능에 따른 분류

| 구분 | 설명 | 예시 |
|------|------|------|
| **기본 스트림** | 실제 데이터 소스/목적지와 직접 연결. 자체적으로 입출력 수행 | `FileInputStream`, `FileReader`, `ByteArrayInputStream`, `StringReader` |
| **보조 스트림** | 자체 입출력 기능 없음. 기본 스트림을 **감싸서(Wrapping)** 버퍼링 등 추가 기능 제공 | `BufferedInputStream`, `InputStreamReader`, `DataInputStream` |

!!! warning "보조 스트림 객체 생성 방법"
    보조 스트림은 반드시 기본 스트림을 생성자 인자로 받아야 한다.
    ```java
    FileInputStream fis = new FileInputStream("text.txt");
    BufferedInputStream bis = new BufferedInputStream(fis); // fis를 감쌈
    ```

---

## 3. java.io 스트림 클래스 전체 목록

| 처리 단위 | 분류 | 입력 스트림 | 출력 스트림 |
|-----------|------|------------|------------|
| **바이트** | 기본 | `InputStream`, `FileInputStream`, `ByteArrayInputStream` | `OutputStream`, `FileOutputStream`, `ByteArrayOutputStream` |
| **문자** | 기본 | `Reader`, `FileReader`, `CharArrayReader`, `StringReader` | `Writer`, `FileWriter`, `CharArrayWriter`, `StringWriter` |
| **바이트** | 보조 | `BufferedInputStream`, `DataInputStream`, `ObjectInputStream` | `BufferedOutputStream`, `PrintStream`, `DataOutputStream`, `ObjectOutputStream` |
| **문자** | 보조 | `BufferedReader` | `BufferedWriter`, `PrintWriter` |
| **기타** | 보조 | `InputStreamReader` | `OutputStreamWriter` |

---

## 4. 최상위 클래스 주요 메소드

### 4-1. InputStream (바이트 입력 최상위 추상 클래스)

| 메소드 | 설명 |
|--------|------|
| `abstract int read()` | 1바이트 읽어 정수로 리턴. 스트림 끝이면 `-1` 리턴 |
| `int read(byte[] b)` | 바이트 배열 `b`에 읽어 저장, 읽은 바이트 수 리턴 |
| `int read(byte[] b, int off, int len)` | `len` 바이트를 읽어 배열 `b`의 `off` 위치부터 저장 |
| `int available()` | 블로킹 없이 읽을 수 있는 바이트 수 |
| `long skip(long n)` | `n` 바이트 건너뜀 |
| `void mark(int readlimit)` | 현재 위치 표시 |
| `void reset()` | `mark()` 위치로 이동 |

### 4-2. OutputStream (바이트 출력 최상위 추상 클래스)

| 메소드 | 설명 |
|--------|------|
| `abstract void write(int b)` | 1바이트 출력 |
| `void write(byte[] b)` | 배열 `b` 전체 출력 |
| `void write(byte[] b, int off, int len)` | 배열 `b`의 `off`위치부터 `len` 바이트 출력 |
| `void flush()` | 버퍼에 남은 데이터를 모두 목적지로 전송 |
| `void close()` | 스트림 닫고 자원 반환 (내부적으로 `flush()` 포함) |

### 4-3. Reader (문자 입력 최상위 추상 클래스)

| 메소드 | 설명 |
|--------|------|
| `int read()` | 문자 1개(2바이트) 읽어 리턴 |
| `int read(char[] cbuf)` | 문자 배열 `cbuf`에 읽어 저장, 읽은 문자 수 리턴 |
| `boolean ready()` | 입력 데이터가 준비되었으면 `true` |
| `abstract void close()` | 스트림 닫고 자원 반환 |

### 4-4. Writer (문자 출력 최상위 추상 클래스)

| 메소드 | 설명 |
|--------|------|
| `void write(int c)` | 문자 1개(2바이트) 출력 |
| `void write(char[] cbuf)` | 문자 배열 전체 출력 |
| `void write(String str)` | 문자열 출력 |
| `void write(String str, int off, int len)` | 문자열 `str`의 `off`부터 `len`개 출력 |
| `void flush()` | 버퍼 비우기 |
| `abstract void close()` | 스트림 닫고 자원 반환 |

---

## 5. 파일 입출력

### 5-1. File 클래스

파일/디렉터리의 **경로 및 정보**를 다루는 클래스.

!!! danger "핵심 주의"
    `File` 클래스는 **입출력 메소드를 제공하지 않는다.** (읽기/쓰기 불가)
    이름과 경로 조회, 생성, 삭제만 가능하다.

**생성자**

```java
File myFile1 = new File("D:\\eclipse\\workspace\\Test\\src"); // 절대경로
File myFile2 = new File("notepad.exe");                       // 상대경로
```

**주요 메소드 (1) — 정보 조회**

| 메소드 | 설명 |
|--------|------|
| `boolean exists()` | 실제 파일/디렉터리로 존재하는가 |
| `boolean isDirectory()` | 디렉터리인가 |
| `boolean isFile()` | 파일인가 |
| `String getName()` | 이름 리턴 |
| `String getPath()` | 경로 전체 리턴 |
| `long length()` | 파일 크기(바이트) 리턴 |

**주요 메소드 (2) — 조작**

| 메소드 | 설명 |
|--------|------|
| `boolean createNewFile()` | 파일 생성 |
| `boolean delete()` | 파일/디렉터리 삭제 |
| `boolean mkdir()` | 디렉터리 생성 (마지막 단계만) |
| `boolean mkdirs()` | 중간 경로 포함 모든 디렉터리 생성 |
| `String[] list()` | 디렉터리 내 파일/디렉터리 이름 목록 (문자열 배열) |
| `File[] listFiles()` | 위와 동일하나 `File` 객체 배열로 리턴 |
| `String getParent()` | 상위 디렉터리 이름 (문자열) |
| `File getParentFile()` | 상위 디렉터리 (`File` 객체) |
| `static File[] listRoots()` | 파일 시스템의 루트 디렉터리 목록 |

**예제: 디렉터리 내용 출력**

```java
import java.io.*;

public class Main {
    public static void main(String args[]) {
        File file = new File("c:\\windows");
        File files[] = file.listFiles();
        int i = 0;
        while (i < files.length) {
            System.out.print(files[i].getPath());
            System.out.println("\t" + files[i].length());
            i++;
        }
    }
}
// 출력 예: c:\windows\addins    0
//          c:\windows\AgSetup.logs    90624
```

---

### 5-2. RandomAccessFile 클래스

파일의 **임의 위치**에서 읽기/쓰기가 가능한 클래스.

- 내부적으로 **파일 포인터(File Pointer)**를 사용
- `seek(pos)`로 포인터 위치를 자유롭게 이동
- 파일 전체를 거대한 **byte 배열**처럼 다룰 수 있음

**생성자**

```java
RandomAccessFile raf = new RandomAccessFile("c:\\java\\test.txt", "r");  // 읽기 전용
RandomAccessFile raf = new RandomAccessFile("c:\\java\\test.txt", "rw"); // 읽기+쓰기
```

| mode | 설명 |
|------|------|
| `"r"` | 읽기 전용 |
| `"rw"` | 읽기/쓰기 겸용 |

**주요 메소드**

| 메소드 | 설명 |
|--------|------|
| `int read()` | 1바이트 읽어 리턴 |
| `int read(byte[] b)` | 바이트 배열에 읽어 저장 |
| `int read(byte[] b, int off, int len)` | 최대 `len`바이트 읽어 `b[off]`부터 저장 |
| `void seek(long pos)` | 파일 포인터를 `pos` 위치로 이동 |
| `void write(byte[] b)` | 바이트 배열을 파일에 씀 |
| `void write(byte[] b, int off, int len)` | 배열 `b`의 `off`부터 `len`바이트 씀 |

**예제: 역순 읽기**

```java
import java.io.*;

public class Main {
    public static void main(String args[]) {
        try (RandomAccessFile raf = new RandomAccessFile("c:\\java\\test.txt", "rw")) {
            for (int i = 0; i < 10; i++)
                raf.write(i);           // 0~9 순서로 씀

            for (int i = 9; i >= 0; i--) {
                raf.seek(i);            // 포인터를 i 위치로 이동
                System.out.print(raf.read()); // 9876543210 출력
            }
        } catch (Exception e) {
            System.out.println(e);
        }
    }
}
// 출력: 9876543210
```

---

### 5-3. FileInputStream / FileOutputStream

바이트 단위 파일 입출력 기본 스트림. 이미지·오디오 등 **이진 파일**에 적합.

**생성자**

```java
// FileInputStream
FileInputStream fis = new FileInputStream(File file);
FileInputStream fis = new FileInputStream(String name);

// FileOutputStream
FileOutputStream fos = new FileOutputStream(String name);          // 덮어쓰기(기본)
FileOutputStream fos = new FileOutputStream(File file, boolean append); // append=true: 이어쓰기
```

!!! tip "파일 이어쓰기 (Append)"
    두 번째 인자로 `true`를 주면 기존 파일 끝에 이어 씀.
    ```java
    FileOutputStream fos = new FileOutputStream("log.txt", true);
    ```

**예제: 파일 복사**

```java
import java.io.*;

public class Main {
    public static void main(String args[]) {
        File inFile  = new File("c:\\Java\\Main.java");
        File outFile = new File("c:\\Java\\FileTemp.java");

        try (InputStream  is = new FileInputStream(inFile);
             OutputStream os = new FileOutputStream(outFile)) {
            int nData;
            nData = is.read();
            while (nData != -1) {   // -1은 파일 끝(EOF)
                os.write(nData);
                nData = is.read();
            }
        } catch (Exception e) {
            System.out.println(e);
        }
    }
}
```

---

### 5-4. FileReader / FileWriter

문자 단위 파일 입출력 기본 스트림. **텍스트 파일** 처리에 적합.

**생성자**

```java
// FileReader
FileReader fr = new FileReader(File file);
FileReader fr = new FileReader(String fileName);

// FileWriter
FileWriter fw = new FileWriter(File file);
FileWriter fw = new FileWriter(String fileName);
FileWriter fw = new FileWriter(File file, boolean append); // 이어쓰기
```

---

## 6. 콘솔 입출력

### 6-1. Console 클래스

키보드 입력 및 화면 출력을 제공하는 클래스.

```java
Console con = System.console(); // Console 객체 획득
```

| 메소드 | 설명 |
|--------|------|
| `String readLine()` | 콘솔에서 한 줄 읽음 |
| `char[] readPassword()` | 비밀번호 읽음 — **입력 시 화면에 표시 안 됨** |
| `PrintWriter writer()` | 콘솔과 연결된 `PrintWriter` 리턴 |
| `Reader reader()` | 콘솔과 연결된 `Reader` 리턴 |

!!! warning "IDE에서 실행 시 주의"
    `System.console()`은 Eclipse 같은 IDE의 내부 콘솔에서는 **`null`을 반환**한다.
    반드시 **명령 프롬프트(cmd)** 에서 실행해야 한다.

**예제**

```java
import java.io.*;

public class Main {
    public static void main(String args[]) {
        Console con = System.console();
        System.out.print("name : ");
        String name = con.readLine();
        System.out.print("password : ");
        char[] pw = con.readPassword(); // 입력 시 화면 미표시

        con.printf("name : %s\n", name);
        con.printf("password : %s\n", new String(pw));
    }
}
```

---

## 7. 보조 스트림

### 7-1. 보조 스트림 개요

- 자체적으로 입출력을 수행하지 **않음**
- 기본 스트림을 생성자 인자로 받아 **감싸서(Wrapping)** 부가 기능 제공
- 프로그램에서는 보조 스트림 객체만 사용하면 됨

```java
FileInputStream fis = new FileInputStream("text.txt"); // 기본 스트림
BufferedInputStream bis = new BufferedInputStream(fis); // 보조 스트림이 fis를 감쌈
// 이후 bis로 입출력
```

### 7-2. 보조 스트림의 종류

| 목적 | 클래스 |
|------|--------|
| **버퍼링** (성능 향상) | `BufferedInputStream`, `BufferedOutputStream`, `BufferedReader`, `BufferedWriter` |
| **기본 자료형 처리** | `DataInputStream`, `DataOutputStream` |
| **다양한 출력 형식** | `PrintStream`, `PrintWriter` |
| **라인 번호 관리** | `LineNumberReader` |
| **바이트↔문자 변환** | `InputStreamReader`, `OutputStreamWriter` |

---

### 7-3. LineNumberReader 클래스

텍스트 파일을 **라인 단위**로 읽는 보조 스트림. `BufferedReader`의 서브 클래스.

**주요 메소드**: `int read()`, `String readLine()`, `int getLineNumber()`, `long skip(long)`

```java
import java.io.*;

public class Main {
    public static void main(String args[]) {
        try (FileReader fr = new FileReader(new File("c:\\Java\\Main.java"));
             LineNumberReader rd = new LineNumberReader(fr)) {
            String line;
            while ((line = rd.readLine()) != null) {
                System.out.println(line);
            }
        } catch (Exception e) {
            System.out.println(e);
        }
    }
}
```

---

### 7-4. InputStreamReader 클래스

**바이트 스트림 → 캐릭터 스트림** 으로 변환해 주는 보조 스트림.

- 한글 등 멀티바이트 문자를 `System.in`(바이트 스트림)으로 받을 때 필수
- 특정 문자 인코딩을 지정할 수 있음

**생성자**: `InputStreamReader(InputStream in, Charset cs)`

```java
try (InputStreamReader isr = new InputStreamReader(System.in, "euc-kr")) {
    int i;
    while ((i = isr.read()) != '끝') {
        System.out.print((char) i);
    }
} catch (Exception e) {
    System.out.println(e);
}
```

---

## 8. 핵심 주의사항 정리

### ① 예외 처리 필수

`java.io`의 거의 모든 입출력 메소드는 `IOException`(또는 하위 `FileNotFoundException`)을 발생시킬 수 있으므로 **반드시 `try-catch`** 로 처리해야 한다.

### ② 스트림 닫기 / flush

- 출력이 끝나면 `close()`를 호출해 자원을 반환한다.
- `close()` 호출 시 내부적으로 `flush()`가 함께 수행된다 (버퍼 잔류 데이터 강제 출력).
- `try-with-resources` 구문을 사용하면 자동으로 `close()` 처리된다.

```java
try (FileInputStream fis = new FileInputStream("...")) {
    // 사용
} // 블록 종료 시 자동 close()
```

### ③ Windows 파일 경로 — 백슬래시 이중 표기

문자열에서 `\`는 이스케이프 문자로 인식되므로 경로 지정 시 `\\`로 두 번 써야 한다.

```java
new File("C:\\java\\test.txt");  // 올바름
new File("C:\java\test.txt");   // 오류
```

### ④ EOF(End Of File) 판별

`InputStream.read()`는 파일 끝에 도달하면 `-1`을 리턴한다.

```java
int nData;
while ((nData = is.read()) != -1) {
    // 처리
}
```

---

## 9. 시험 출제 포인트 🎯

| 포인트 | 내용 |
|--------|------|
| **클래스명 → 특성 판별** | `~InputStream/OutputStream` = 바이트 / `~Reader/Writer` = 문자 |
| **기본 vs 보조 구분** | 자체 입출력 가능 = 기본 / 다른 스트림을 인자로 받아야 함 = 보조 |
| **File 클래스 한계** | `File` 클래스로는 파일 내용을 읽거나 쓸 수 **없다** |
| **RandomAccessFile** | `seek(pos)`로 임의 위치 접근 가능 (일반 스트림은 순차 접근만) |
| **InputStreamReader 용도** | 바이트 스트림을 캐릭터 스트림으로 변환, 한글 입력 시 필수 |
| **보조 스트림 생성** | 기본 스트림 객체를 먼저 생성한 뒤 생성자 인자로 전달 |
| **append 이어쓰기** | `FileOutputStream(file, true)` / `FileWriter(file, true)` |
| **Console null 반환** | Eclipse 등 IDE 내부에서 실행 시 `System.console()` = `null` |
| **EOF 판별값** | `read()` 리턴값이 `-1` 이면 파일 끝 |

---

## 10. 연습 문제

**Q1.** 키보드에서 한글을 입력받기 위해 바이트 단위의 표준 입력 스트림(`System.in`)을 캐릭터 스트림으로 변환하는 클래스는?

??? note "정답"
    **`InputStreamReader`**
    
    `System.in`은 바이트 스트림(`InputStream`)이다. 한글은 2바이트 이상으로 표현되므로 `InputStreamReader`를 통해 문자 스트림으로 변환해야 한다.
    ```java
    InputStreamReader isr = new InputStreamReader(System.in);
    ```

---

**Q2.** 다음 중 **기본 스트림**에 해당하지 않는 것은?

1. `StringReader`
2. `FileReader`
3. `ByteArrayInputStream`
4. `BufferedReader`

??? note "정답"
    **④ `BufferedReader`**
    
    1·2·3은 각각 문자열, 파일, 바이트 배열이라는 구체적인 데이터 소스에서 직접 읽는 기본 스트림이다.
    `BufferedReader`는 자체 데이터 소스가 없고, 다른 `Reader`를 생성자 인자로 받아 버퍼링을 제공하는 **보조 스트림**이다.

---

**Q3.** `BufferedReader` 클래스에 관한 설명으로 **틀린 것**은?

1. `Reader`의 자식 클래스이다.
2. `read()`와 `readLine()` 등 다양한 입력 메소드를 제공한다.
3. **바이트 단위**의 입력 기능을 제공한다.
4. 입력 과정에 버퍼링 기능을 제공한다.

??? note "정답"
    **③ 바이트 단위의 입력 기능을 제공한다.**
    
    이름이 `~Reader`로 끝나므로 **문자(캐릭터) 단위** 스트림이다. 바이트 단위 버퍼링이 필요하다면 `BufferedInputStream`을 사용한다.
    
    - ①: `BufferedReader`는 `Reader` 상속 → 맞음
    - ②: `readLine()`으로 한 줄씩 읽기 가능 → 맞음
    - ④: 버퍼링 기능 제공 → 맞음

---

*다음 강의: **10강 — java.nio 패키지의 활용***
