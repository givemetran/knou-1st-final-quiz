# 15강. 딥러닝(2) — ResNet · RNN · 트랜스포머 핵심 정리

> 방통대 인공지능 | 컴퓨터과학과 이병래 교수  
> 범위: 심층 합성곱 신경망(ResNet) · 순환 신경망(RNN/LSTM/GRU) · seq2seq · 어텐션 · 트랜스포머

---

## 1. 심층 합성곱 신경망 — 층 수와 성능

### 1.1 층과 특징 검출의 관계

CNN에서 층의 깊이에 따라 추출하는 특징의 수준이 다르다.

- **저층(얕은 층):** 선, 모서리 등 **낮은 수준의 특징** 추출
- **고층(깊은 층):** 눈, 코, 얼굴 등 **높은 수준의 복합적 특징** 추출

층 수가 많을수록 특징의 수준을 풍부하게 → **높은 표현력**

### 1.2 문제: 무조건 깊게 쌓으면 성능이 좋아지는가?

그렇지 않다. **층이 매우 많아지면 오히려 학습 품질이 떨어지는 문제**가 발생한다.

**실험 증거 (Kaiming He et al., 2016 — ImageNet Top-1 Error):**

| 구조 | 층 수 | Top-1 Error |
|------|-------|-------------|
| **Plain 망** (스킵 연결 없음) | 18층 | 27.94% |
| **Plain 망** | 34층 | 28.54% (더 나빠짐!) |
| **ResNet** (스킵 연결 있음) | 18층 | 27.88% |
| **ResNet** | 34층 | 25.03% |
| **ResNet** | 50층 | 22.85% |
| **ResNet** | 152층 | 21.43% |

Plain 망은 34층이 18층보다 오히려 나쁘지만, ResNet은 층이 깊어질수록 성능이 꾸준히 향상된다.

---

## 2. ResNet (Residual Network)

**제안자:** Kaiming He et al., "Deep Residual Learning for Image Recognition," CVPR 2016

### 2.1 잔차 블록 (Residual Block) 개념

기존 망이 `H(x)`를 직접 학습하는 대신, **잔차(residual) `F(x) = H(x) - x`를 학습**하도록 구조를 변경.

$$H(\mathbf{x}) = F(\mathbf{x}) + \mathbf{x}$$

- `x`: 입력 (스킵 연결 / 항등 연결 / 숏컷 연결로 바이패스됨)
- `F(x)`: 두 합성곱 층을 거쳐 나온 출력
- 덧셈 후 ReLU 적용

```
         x ─────────────────┐
         │                  │ (identity / skip connection)
      Conv2D                │
      ReLU                  │
      Conv2D                │
         │                  │
         └────────── + ─────┘
                     │
                   ReLU
                     │
                  출력 H(x) = F(x) + x
```

### 2.2 채널 수가 다를 경우

F(x)와 x의 **규격(shape)이 같아야** 덧셈이 가능하다.  
채널 수가 다르다면 **1×1 합성곱**을 x에 적용하여 채널 수를 맞춘다.

```
x → 1×1 Conv → (채널 수 맞춘 x)
                    │
                    + ← F(x)
```

### 2.3 Keras로 잔차 블록 구현

```python
def res_blk(x, n_filters, f_size=3):
    xx = Conv2D(n_filters, f_size, padding='same')(x)   # 입력과 출력 크기 유지
    xx = ReLU()(xx)
    xx = Conv2D(n_filters, f_size, padding='same')(xx)  # 마찬가지로 same padding
    return ReLU()(xx + x)                               # 스킵 연결 더한 후 ReLU
```

> `padding='same'` 필수 — 입력 `x`와 합성곱 출력 `xx`의 공간 크기(height, width)가 같아야 `xx + x`가 가능하다.  
> ReLU는 반드시 `xx + x` **이후**에 적용한다.

---

## 3. MNIST ResNet 실습 모델

### 3.1 모델 구조 (Functional API)

```
입력: 28×28×1
  │
  ├─ Conv2D(64, 3×3, ReLU)        → 26×26, 64ch
  ├─ res_blk(64, 3×3)             → 26×26, 64ch  [스킵 연결]
  ├─ MaxPooling2D(2×2)            → 13×13, 64ch
  │
  ├─ res_blk(64, 3×3)             → 13×13, 64ch  [스킵 연결]
  ├─ MaxPooling2D(2×2)            →  6×6,  64ch
  │
  ├─ Conv2D(32, 3×3)              →  4×4,  32ch  [활성함수 없음]
  │
  ├─ Flatten()                    → 512  (= 4×4×32)
  ├─ Dense(64, ReLU)              → 64
  └─ Dense(10, Softmax)           → 10
```

### 3.2 Sequential API vs Functional API 차이

14강 CNN과 15강 ResNet은 모델 구성 방식이 다르다.

| 구분 | 14강 (일반 CNN) | 15강 (ResNet) |
|------|----------------|---------------|
| API | `Sequential()` + `model.add()` | **Functional API** — `Input()` → 레이어 → `Model()` |
| 이유 | 층이 단순히 순서대로 연결됨 | 스킵 연결처럼 **분기 및 병합**이 필요한 구조는 Functional API 필요 |

### 3.3 전체 실습 코드

#### [1] 패키지 불러오기

```python
from tensorflow.keras import datasets
from tensorflow.keras import Model, Input, optimizers
from tensorflow.keras.layers import Flatten, Dense
from tensorflow.keras.layers import Conv2D, ReLU
from tensorflow.keras.layers import MaxPooling2D
import matplotlib.pyplot as plt
import numpy as np
```

> 14강과 달리 `Model`, `Input`, `ReLU`를 추가로 import한다.

#### [2] 데이터 준비

```python
(train_imgs, train_labels), (test_imgs, test_labels) = datasets.mnist.load_data()

train_imgs, test_imgs = train_imgs / 255.0, test_imgs / 255.0
train_imgs = train_imgs.reshape(60000, 28, 28, 1)
test_imgs  = test_imgs.reshape(10000, 28, 28, 1)
```

#### [3] 잔차 블록 함수 정의

```python
def res_blk(x, n_filters, f_size=3):
    xx = Conv2D(n_filters, f_size, padding='same')(x)
    xx = ReLU()(xx)
    xx = Conv2D(n_filters, f_size, padding='same')(xx)
    return ReLU()(xx + x)
```

#### [4] 모델 구성 (Functional API)

```python
inputs = Input(shape=(28, 28, 1))
x = Conv2D(64, 3, activation='relu')(inputs)
x = res_blk(x, 64, 3)
x = MaxPooling2D((2, 2))(x)
x = res_blk(x, 64, 3)
x = MaxPooling2D((2, 2))(x)
x = Conv2D(32, 3)(x)        # 활성함수 미지정 (기본 없음)
x = Flatten()(x)
x = Dense(64, activation='relu')(x)
outputs = Dense(10, activation='softmax')(x)

model = Model(inputs=inputs, outputs=outputs)
model.summary()
```

#### [5] 컴파일 및 훈련

```python
model.compile(
    optimizer=optimizers.SGD(0.01, momentum=0.9),
    loss='sparse_categorical_crossentropy',
    metrics=['accuracy']
)
model.fit(train_imgs, train_labels, epochs=5)
```

---

## 4. 순환 신경망 (RNN)

### 4.1 RNN 개념

**목적:** 연속적으로 발생하는 데이터(**시퀀스**)의 처리

- 시계열 데이터: 주가, 날씨 등 시간에 따라 변화하는 데이터
- 자연언어 문장: 순서에 따라 나열된 단어

**구조:** 사이클을 형성하는 **순환 연결** 포함 → 이전 입력에 대한 **'기억'** 유지 가능

### 4.2 RNN 수식

$$\mathbf{h}_t = f_h(\mathbf{w}_x \mathbf{x}_t + \mathbf{w}_h \mathbf{h}_{t-1} + \mathbf{b}_h)$$

$$\mathbf{o}_t = f_o(\mathbf{w}_o \mathbf{h}_t + \mathbf{b}_o)$$

| 기호 | 의미 |
|------|------|
| $\mathbf{x}_t$ | 시점 t의 입력 벡터 |
| $\mathbf{h}_t$ | 시점 t의 은닉 상태 (메모리 셀) |
| $\mathbf{h}_{t-1}$ | 직전 시점의 은닉 상태 |
| $\mathbf{o}_t$ | 시점 t의 출력 벡터 |
| $\mathbf{w}_x, \mathbf{w}_h, \mathbf{w}_o$ | 가중치 행렬 (모든 시점에서 공유) |
| $\mathbf{b}$ | 바이어스, $f$: 활성함수 |

> 가중치가 모든 시점에서 **공유**됨 → 시퀀스 길이와 무관하게 파라미터 수 고정

### 4.3 Unroll과 메모리 셀

순환 연결을 시간축으로 펼치면(unroll):

```
h0 → h1 → h2 → ... → ht-1 → ht
↑    ↑    ↑           ↑      ↑
x0   x1   x2          xt-1   xt

o0   o1   o2          ot-1   ot
↑    ↑    ↑           ↑      ↑
(각 시점에서 출력 생성)
```

은닉 상태 박스(h) = **메모리 셀** — 이전 시점의 정보를 다음 시점으로 전달

### 4.4 심층 RNN

은닉층을 여러 층 쌓아 더 복잡한 패턴을 학습:

```
o0   o1   o2   ...
↑    ↑    ↑
h(L): L번째 은닉층
↑    ↑    ↑
h(2): 2번째 은닉층
↑    ↑    ↑
h(1): 1번째 은닉층
↑    ↑    ↑
x0   x1   x2
```

### 4.5 RNN 훈련: BPTT

**BPTT (BackPropagation Through Time):** 손실함수 계산 후 **시간 단계의 역순**으로 경사를 전달하며 가중치 업데이트.

```
h0 → h1 → h2 → h3
              ↓
     L(o0, o1, o2, o3, ô0, ô1, ô2, ô3)
              ↓
     역전파 (시간 역순: t=3 → t=0)
```

### 4.6 기본 RNN의 문제점

메모리 셀은 한정된 길이의 패턴만 기억 가능.

**시퀀스가 길어지면 최근 정보만 남고 오래된 정보는 손실** → 장기 의존성(Long-term Dependency) 문제

---

## 5. 개선된 RNN 모델

### 5.1 LSTM (Long Short-Term Memory)

은닉 상태를 **장기기억 벡터(c)**와 **단기기억 벡터(h)** 두 가지로 분리해 관리.

**3가지 게이트로 정보 흐름 제어:**

| 게이트 | 역할 |
|--------|------|
| **망각 게이트** (forget gate, **f**t) | 장기기억에서 **잊어야 할** 정보 결정 |
| **입력 게이트** (input gate, **i**t) | 입력 정보 중 **기억해야 할** 것 결정 |
| **출력 게이트** (output gate, **o**t) | 출력 생성 시 **남겨야 할** 정보 결정 |

**LSTM 내부 흐름 요약:**

```
ct-1 ──→ ⊙(ft) ──→ + ──→ ct  (장기기억 벡터)
                    ↑
              ⊙(it · c̃t)      (새 정보 반영)
                    ↓
              ⊙(ot · tanh(ct)) → ht  (단기기억 벡터)
```

- `σ`: 시그모이드 (0~1 출력 → 게이트 역할)
- `tanh`: -1~1 출력
- `⊙`: 아다마르 곱 (element-wise 곱)

### 5.2 GRU (Gated Recurrent Unit)

LSTM을 **단순화**한 모델.

| 비교 항목 | LSTM | GRU |
|----------|------|-----|
| 상태 벡터 | 장기기억(c) + 단기기억(h) **2개** | **h 1개** |
| 게이트 수 | 3개 (망각, 입력, 출력) | **2개** (리셋, 업데이트) |
| 출력 게이트 | 있음 | **제거** |
| 망각/입력 관계 | 독립적 | **하나의 게이트가 동시 제어** (망각 열리면 입력 닫힘, 반대도 마찬가지) |
| 속도 | 느림 | **더 빠름** |
| 성능 | 높음 | LSTM과 **유사** |

---

## 6. 자연언어 번역과 RNN

### 6.1 인코더-디코더 (seq2seq)

**seq2seq:** 시퀀스를 입력받아 다른 시퀀스로 변환하는 인코더-디코더 구조

```
인코더                         디코더
I → like → baseball → . → <eos>
                             ↓
                         [문맥 벡터]
                             ↓
              <bos> → 나는 → 야구를 → 좋아해 → . → <eos>
```

- `<bos>` (Beginning of Sequence): 디코더 시작 신호
- `<eos>` (End of Sequence): 시퀀스 종료 신호
- **인코더와 디코더 구현에 기본 RNN, LSTM, GRU 모두 사용 가능**

**seq2seq 문제점:** 디코더의 **모든 시점에서 동일한 문맥 벡터** 사용 → 시퀀스가 길면 앞쪽 정보가 문맥 벡터에 충분히 남지 못함

### 6.2 어텐션 (Attention) 메커니즘

seq2seq의 고정된 문맥 벡터 문제를 해결.

**핵심 아이디어:** 디코더가 각 출력을 생성할 때, **인코더의 모든 시점 은닉 상태에 대해 가중 평균**을 취해 동적 문맥 벡터 생성.

$$\mathbf{c}_t = \sum_i \alpha_t(i) \cdot \mathbf{h}_i$$

| 기호 | 의미 |
|------|------|
| $\mathbf{c}_t$ | 시점 t의 동적 문맥 벡터 |
| $\alpha_t(i)$ | 시점 t에서 인코더의 i번째 은닉 상태에 대한 어텐션 가중치 |
| $\mathbf{h}_i$ | 인코더의 i번째 시점 은닉 상태 |

- 어텐션 가중치 α는 모델의 손실을 줄일 수 있도록 **훈련을 통해 결정**
- 디코더 각 시점에서 **가장 관계 깊은 입력에 집중** 가능

```
                 ct (동적 문맥 벡터)
                / | | | \
        α(0) α(1) α(2) α(3) α(4)
          ↓    ↓    ↓    ↓    ↓
          h0   h1   h2   h3   h4
          ↑    ↑    ↑    ↑    ↑
          I   like  base  .  <eos>
```

---

## 7. 트랜스포머 (Transformer)

### 7.1 핵심 아이디어

**RNN을 완전히 배제하고 셀프 어텐션(Self-Attention)만으로 인코더-디코더 구현.**

| 특징 | 내용 |
|------|------|
| **병렬 처리** | 시퀀스를 순차 처리하지 않고 **전체를 한 번에** 처리 → 훈련 병렬화 가능 |
| **장거리 의존성** | 멀리 떨어진 단어 사이의 관계를 직접 연결해 잘 표현 |
| **LLM 기반** | GPT, BERT 등 거대 언어 모델(LLM)의 핵심 아키텍처 |

### 7.2 트랜스포머 구조 구성 요소

```
Inputs                          Outputs (shifted right)
   ↓                                   ↓
Embedding + Positional Encoding    Embedding + Positional Encoding
   ↓                                   ↓
[인코더 블록] × N                  Masked Multi-Head Attention
  Multi-Head Attention               Add & Norm
  Add & Norm                            ↓
  Feed Forward                    Multi-Head Attention ← (인코더 출력)
  Add & Norm                         Add & Norm
                                    Feed Forward
                                    Add & Norm
                                 [디코더 블록] × N
                                        ↓
                                     Linear
                                     Softmax
                                        ↓
                                Output Probabilities
```

| 구성요소 | 역할 |
|----------|------|
| **Positional Encoding** | 순서 정보 없는 어텐션에 위치 정보를 주입 |
| **Multi-Head Attention** | 여러 관점의 어텐션을 병렬로 계산 |
| **셀프 어텐션** | 같은 시퀀스 내 토큰들 간의 관계 계산 |
| **Add & Norm** | 잔차 연결 + 레이어 정규화 |
| **Feed Forward** | 각 위치에 독립적으로 적용되는 완전연결층 |
| **Masked Attention** | 디코더에서 미래 토큰을 보지 못하도록 마스킹 |

### 7.3 RNN vs 트랜스포머 비교

| 항목 | RNN | 트랜스포머 |
|------|-----|-----------|
| 처리 방식 | **순차적** (t=0, 1, 2, ...) | **병렬** (전체 시퀀스 동시) |
| 장거리 의존성 | 약함 (정보 손실) | 강함 (직접 연결) |
| 훈련 속도 | 느림 | 빠름 |
| 메모리 | 낮음 | 높음 (전체 시퀀스 어텐션) |
| 활용 | 시계열 예측 | GPT, BERT, LLM |

---

## 8. 모델 계보 요약

```
시퀀스 처리 계보:
RNN (기본 순환 구조)
 └─ 장기 의존성 문제
     ├─ LSTM (장기/단기 기억 + 3 gates)
     └─ GRU  (단순화, 1 상태 벡터 + 2 gates)

번역 모델 계보:
seq2seq (인코더-디코더, 고정 문맥 벡터)
 └─ 정보 손실 문제
     └─ Attention (동적 문맥 벡터)
         └─ Transformer (RNN 제거, Self-Attention 전용)
             └─ GPT, BERT, LLM (거대 언어 모델)

심층 CNN 계보:
Plain CNN (그냥 쌓기)
 └─ 층 증가 시 학습 품질 저하
     └─ ResNet (잔차 블록 + 스킵 연결)
         └─ 152층도 안정적 학습 가능
```

---

## 9. 기출 퀴즈 & 해설

### Q1. ResNet에 대한 설명으로 올바른 것은?

1. 모든 층이 완전한 순차적 구조로 연결된다.
2. 순환 신경망 구조이다.
3. 내부 층의 활성함수는 선형함수를 사용하고, 최종 출력층에 ReLU를 사용한다.
4. 스킵 연결을 포함하는 잔차 블록을 사용하여 깊은 심층망의 학습이 잘 이루어지게 하려는 것이다.

**정답: 4**

ResNet은 입력 x를 층을 건너뛰어 출력에 직접 더하는 **항등 스킵 연결(identity skip connection)**을 포함한 잔차 블록을 사용한다. 이로써 깊은 신경망에서도 최적화가 잘 이루어진다.

---

### Q2. RNN에 대한 설명으로 옳은 것은?

1. 피드 포워드 연결만으로 구성된다.
2. 은닉 상태를 표현하는 층은 1개의 뉴런으로 구성된다.
3. 이전 입력에 대한 '기억'을 유지할 수 있게 설계한다.
4. 고정된 길이의 입력을 대상으로 하는 모델이다.

**정답: 3**

- ❌ 1번: RNN은 **순환 연결(사이클)**을 포함한다. 피드포워드만 있으면 일반 신경망.
- ❌ 2번: 은닉 상태는 **벡터**이며 여러 뉴런으로 구성된다.
- ✅ 3번: 순환 연결로 이전 입력에 대한 기억(은닉 상태)을 유지한다.
- ❌ 4번: RNN은 **가변 길이** 시퀀스를 처리할 수 있다.

---

### Q3. 장기기억 벡터와 단기기억 벡터, 3개 게이트를 사용하는 모델은?

1. LSTM
2. GRU
3. SOM
4. ResNet

**정답: 1**

LSTM은 은닉 상태를 장기기억 벡터(c)와 단기기억 벡터(h)로 분리하고, 망각·입력·출력 **3가지 게이트**로 정보 흐름을 제어한다.

GRU는 상태 벡터가 1개이며, 게이트가 2개(출력 게이트 없음)라는 점에서 다르다.

---

### Q4. 시퀀스를 입력으로 받아 다른 시퀀스로 변환하는 인코더-디코더 모델은?

1. CNN
2. seq2seq
3. LSTM
4. RBM

**정답: 2**

seq2seq는 영어 문장(시퀀스)을 인코더로 문맥 벡터로 압축하고, 디코더로 한국어 번역 문장(다른 시퀀스)을 생성하는 대표적인 인코더-디코더 구조다.

---

### Q5. 디코더의 각 시점에서 가장 관계 깊은 입력에 주의를 기울이는 구조는?

1. 어텐션 메커니즘
2. BPTT
3. 잔차 블록
4. 메모리 셀

**정답: 1**

어텐션 메커니즘은 디코더가 출력을 생성할 때마다 인코더의 모든 은닉 상태에 대한 가중 평균으로 동적 문맥 벡터를 생성한다. 이로써 seq2seq의 고정된 문맥 벡터가 가진 정보 손실 문제를 해결한다.

---

### Q6. GPT, BERT 등 거대 언어 모델에 활용되는 모델은?

1. seq2seq
2. ResNet
3. 트랜스포머
4. GRU

**정답: 3**

트랜스포머는 RNN을 배제하고 셀프 어텐션만으로 병렬 처리가 가능한 인코더-디코더를 구현한 모델이다. GPT, BERT 등 현대 LLM의 기본 아키텍처로 사용된다.

---

## 10. 실습 핵심 주의사항

| 항목 | 내용 |
|------|------|
| **API 선택** | 스킵 연결처럼 분기·병합이 있는 구조 → `Functional API` (`Input` + `Model`) 사용 |
| **padding='same'** | 잔차 블록에서 `xx + x` 덧셈을 위해 Conv2D에 `padding='same'` 필수 |
| **ReLU 순서** | `ReLU()(xx + x)` — 반드시 스킵 연결 **더한 후** ReLU 적용 |
| **import ReLU** | 15강에서는 `activation='relu'` 대신 **레이어로서의 `ReLU()`** 사용 |
| **1×1 합성곱** | 스킵 연결에서 채널 수 불일치 시 1×1 Conv로 맞춤 |
