# 14강. 딥러닝(1) — CNN 핵심 정리

> 방통대 인공지능 | 컴퓨터과학과 이병래 교수  
> 범위: 심층 신경망(DNN) 개요 · 학습 개선 기법 · 합성곱 신경망(CNN) 구조 · Keras 실습

---

## 1. 심층 신경망(DNN) 개요

**심층 신경망(Deep Neural Networks)**이란 입력층과 출력층 사이에 **다수의 은닉층**이 연결된 신경망이다. 데이터에 내재하는 복잡한 패턴이나 특징을 잘 파악할 수 있어 뛰어난 성능을 보인다.

### 1.1 학습 시 주요 문제점

| 문제 | 설명 | 원인 |
|------|------|------|
| **경사 소멸** (Vanishing Gradient) | 역전파 시 입력층 방향으로 갈수록 경사(gradient)가 지수함수적으로 감쇠 → 입력층 근처 가중치가 거의 학습되지 않음 | 시그모이드처럼 **포화(saturation)** 구간에서 미분값 ≈ 0이 되는 활성함수 사용 |
| **과적합** (Overfitting) | 특정 학습 데이터에 지나치게 의존적으로 학습 → 새 데이터 일반화 성능 저하 | 모델 복잡도 과다, 학습 데이터 부족 |
| **계산량 폭발** | 방대한 파라미터와 데이터로 연산량 급증 | 은닉층·뉴런 수 증가에 따른 구조적 문제 |

---

## 2. 딥러닝 — 학습 방법의 개선

심층 신경망의 문제점들을 해결하기 위한 **제반 학습 기술**의 총칭.

### 2.1 경사 소멸 문제 개선

#### 활성함수 교체

**시그모이드 문제점:** 입력이 크거나 작으면 출력이 포화(0 또는 1에 가까워짐) → 그 구간에서 미분값(df/dx)이 거의 0 → 역전파 시 경사가 사라짐.

대신 아래 함수들을 사용한다:

| 함수 | 수식 | 특징 |
|------|------|------|
| **ReLU** | f(x) = max(0, x) | 양수 구간에서 미분 = 1 → 경사 소멸 없음 |
| **Leaky ReLU** | f(x) = max(ax, x) | a: 작은 양의 상수. 음수 구간에서도 소량의 경사 유지 |
| **GELU** | f(x) = x·Φ(x) | Φ(x): 표준 정규분포 누적분포함수. 트랜스포머 계열에 주로 사용 |

#### 가중치 초기화 개선

- **사전 학습 (제프리 힌턴 등, 2006):** 심층 신뢰망(DBN)으로 사전 학습 후 미세 조정
- **Xavier 초기화 (자비에르 글로로트 등, 2010):** 뉴런의 팬-인(fan-in)·팬-아웃(fan-out)에 따라 가중치 범위 결정 → 시그모이드·tanh와 잘 맞음
- **He 초기화 (카이밍 허 등, 2015):** ReLU 계열 활성함수에 맞게 팬-인 기준으로 범위 결정

> 가중치를 모두 0으로 초기화하면 모든 뉴런이 동일한 값을 학습하여 신경망이 제대로 작동하지 않는다.

### 2.2 과적합 문제 개선

#### 규제 (Regularization)

- **L1 규제:** 가중치의 절댓값 합에 패널티 부과 → 희소(sparse) 가중치 유도
- **L2 규제 (가중치 감쇠):** 가중치의 제곱합에 패널티 부과 → 가중치 값을 전반적으로 작게 유지

적절한 규제를 통해 모델을 단순화하면 과적합을 방지할 수 있다.

#### 드롭아웃 (Dropout)

훈련 중 **일정 확률(p)에 따라 뉴런을 무작위로 일시적 제거**하는 기법.

- 훈련 시: 확률 p로 뉴런 비활성화 (예: p = 0.5 → 절반 제거)
- **추론(테스트) 시: 모든 뉴런 사용** (드롭아웃 미적용)

매 학습 반복마다 다른 부분 신경망을 훈련하는 효과 → 앙상블과 유사한 일반화 효과

### 2.3 계산량 문제 해결

- **GPU / TPU** 등 대단위 병렬 처리 하드웨어 활용
- 딥러닝 프레임워크: **TensorFlow, Keras, PyTorch** 등

### 2.4 다양한 딥러닝 모델

- 합성곱 신경망 **(CNN)** — 영상·비디오 처리
- 순환 신경망 **(RNN)** — LSTM, GRU — 순서가 있는 데이터(시계열, 텍스트)
- **트랜스포머 (Transformer)** — 현재 NLP·멀티모달의 주류

---

## 3. 합성곱 신경망 (CNN)

### 3.1 개념

동물의 **시각 피질(visual cortex)** 원리를 기반으로 설계된 신경망 모델.

- 시각 피질의 신경세포는 **수용야(receptive field)**라는 제한된 감각 영역에만 반응
- 서로 다른 신경세포의 수용야가 **부분적으로 중첩**하며 전체 시야를 포괄
- 특정 신경세포는 **특정 시각적 패턴에만** 반응

→ 영상 인식, 비디오 처리 등 **컴퓨터 시각(Computer Vision)** 응용에 적합

### 3.2 CNN 주요 구성요소

| 구성요소 | 역할 |
|----------|------|
| **합성곱층** (Conv Layer) | 필터(마스크)를 슬라이딩하며 특징(feature) 추출 |
| **풀링층** (Pooling Layer) | 서브샘플링 → 출력 크기 축소, 위치 불변성 확보 |
| **ReLU층** | 합성곱 결과에 비선형 활성함수 적용 |
| **완전연결층** (FC Layer) | 추출된 특징으로 최종 분류(Classification) 수행 |

> 역할 혼동 주의  
> - **특징 추출** → 합성곱층  
> - **비선형 활성함수 적용** → ReLU층  
> - **서브샘플링(크기 축소)** → 풀링층  
> - **최종 분류** → 완전연결층

역사적 예시: LeCun 등이 제안한 **LeNet-5** (합성곱→서브샘플링→합성곱→서브샘플링→완전연결 구조)

### 3.3 합성곱층 상세

#### 합성곱 연산

입력 이미지 위에 **필터(마스크)**를 겹쳐 놓고, 겹치는 영역의 원소별 곱의 합을 출력값으로 계산한다. 필터를 슬라이딩하며 이 과정을 반복해 **특징 맵(feature map)**을 생성한다.

#### 스트라이드 (Stride)

필터를 이동하는 **간격**. 스트라이드가 클수록 출력 크기가 작아진다.

#### 패딩 (Padding)

입력 가장자리에 값(주로 0)을 추가하는 것.

- **패딩 없음 (valid):** 출력이 입력보다 작아짐
- **패딩 있음 (same):** 출력 크기를 입력과 동일하게 유지 가능

#### ⭐ 출력 크기 계산 공식 (시험 출제)

$$S_{out} = \left\lfloor \frac{S_{in} - S_f + 2P}{stride} \right\rfloor + 1$$

| 기호 | 의미 |
|------|------|
| $S_{out}$ | 출력 크기 |
| $S_{in}$ | 입력 크기 |
| $S_f$ | 필터 크기 |
| $P$ | 패딩 크기 |
| $stride$ | 스트라이드 |

> 소수점이 나오면 **내림(floor)** 처리

**예시 1** — 패딩 없음: 입력 28×28, 필터 5, stride 2, P=0

$$S_{out} = \left\lfloor \frac{28 - 5 + 0}{2} \right\rfloor + 1 = 11 + 1 = 12$$

→ 출력 크기: **12×12**

**예시 2** — 패딩 있음: 입력 28×28, 필터 5, stride 2, P=2

$$S_{out} = \left\lfloor \frac{28 - 5 + 4}{2} \right\rfloor + 1 = 13 + 1 = 14$$

→ 출력 크기: **14×14**

#### ⭐ 파라미터(가중치) 수 계산 공식 (시험 출제)

$$\text{파라미터 수} = (S_f \times S_f \times C_{in} + 1) \times C_{out}$$

| 기호 | 의미 |
|------|------|
| $S_f \times S_f$ | 필터 크기 |
| $C_{in}$ | 입력 채널 수 |
| $+1$ | 각 필터당 바이어스 1개 |
| $C_{out}$ | 필터 개수 = 출력 채널 수 |

**LeNet-5 예시 1 — 첫째 합성곱층**  
32×32×**1채널** 입력, 필터 **5×5**, 필터 수 **6개**, 패딩 없음, stride 1

$$\text{파라미터 수} = (5 \times 5 \times 1 + 1) \times 6 = 26 \times 6 = 156 \text{개}$$

출력: **6개의 28×28 특징 맵**

**LeNet-5 예시 2 — 둘째 합성곱층**  
14×14×**6채널** 입력, 필터 **5×5**, 필터 수 **16개**, 패딩 없음, stride 1

$$\text{파라미터 수} = (5 \times 5 \times 6 + 1) \times 16 = 151 \times 16 = 2{,}416 \text{개}$$

출력: **16개의 10×10 특징 맵**

> 합성곱층은 **가중치 공유(weight sharing)** 구조이므로, 출력 크기(특징 맵의 픽셀 수)와 무관하게 필터 규격만으로 파라미터 수가 결정된다.

### 3.4 풀링층 상세

입력을 **서브샘플링(subsampling)**하여 크기를 줄이는 단계.

- 필터 크기, 스트라이드, 풀링 방법을 지정
- **최대 풀링(Max Pooling)** 이 가장 많이 사용됨 → 해당 영역에서 최댓값 선택

**예시 — 필터 2×2, stride 2, Max Pooling**

```
입력 (6×6)          출력 (3×3)
4  2  5  3  1  3     4  5  3
1  3  2  2  1  2  →  6  4  2
2  2  4  3  2  1     3  5  4
3  6  3  1  1  2
1  2  3  5  2  4
2  3  1  2  1  3
```

- 좌상단 2×2 영역 {4,2,1,3} → max = **4**
- 그 오른쪽 2×2 영역 {5,3,2,2} → max = **5**
- 이런 방식으로 stride 2씩 이동하며 진행

### 3.5 완전연결층 (Fully Connected Layer)

- 합성곱·풀링층을 거쳐 추출된 다차원 특징 맵을 **Flatten**으로 1차원 배열로 변환
- 일반적인 피드포워드 신경망(Dense 층)으로 고수준 추론 수행
- **최종 출력층이 분류기 역할** 담당 → 클래스 수만큼 출력 뉴런
- **Softmax** 함수를 통해 각 클래스에 속할 확률 계산

---

## 4. MNIST CNN 구조 (강의 실습 모델)

### 4.1 전체 레이어 흐름

```
입력: 28×28×1
  │
  ├─ Conv2D(32, 3×3, ReLU)  → 26×26, 32ch  [패딩 없음, stride 1]
  ├─ MaxPooling2D(2×2)       → 13×13, 32ch
  │
  ├─ Conv2D(64, 3×3, ReLU)  → 11×11, 64ch
  ├─ MaxPooling2D(2×2)       →  5×5,  64ch
  │
  ├─ Conv2D(64, 3×3, ReLU)  →  3×3,  64ch
  │
  ├─ Flatten()               → 576  (= 3×3×64)
  ├─ Dense(64, ReLU)         → 64
  └─ Dense(10, Softmax)      → 10  [0~9 숫자 분류]
```

### 4.2 각 단계 크기 계산 확인

첫 Conv2D (입력 28, 필터 3, P=0, stride 1):

$$\left\lfloor \frac{28 - 3 + 0}{1} \right\rfloor + 1 = 26 \quad \Rightarrow 26 \times 26$$

MaxPooling (입력 26, 필터 2, stride 2):

$$\left\lfloor \frac{26 - 2}{2} \right\rfloor + 1 = 13 \quad \Rightarrow 13 \times 13$$

이후 동일 방식으로 11→5→3 으로 감소. Flatten 후 `3 × 3 × 64 = 576`.

---

## 5. Keras 실습 — MNIST CNN 전체 코드

### [1] 패키지 불러오기

```python
from tensorflow import keras
from keras import datasets, models
from keras import Sequential, optimizers
from keras.layers import Flatten, Dense, Conv2D, MaxPooling2D
import matplotlib.pyplot as plt
import numpy as np
```

### [2] 데이터 준비

```python
(train_imgs, train_labels), (test_imgs, test_labels) = datasets.mnist.load_data()

# 픽셀 값 정규화 (0~255 → 0~1)
train_imgs, test_imgs = train_imgs / 255.0, test_imgs / 255.0

# Conv2D 입력 형식에 맞게 reshape (샘플수, 높이, 너비, 채널)
train_imgs = train_imgs.reshape(60000, 28, 28, 1)
test_imgs  = test_imgs.reshape(10000, 28, 28, 1)
```

### [3] 모델 구성

```python
model = Sequential()

# 합성곱 + 풀링 블록 1
model.add(Conv2D(32, (3, 3), activation='relu', input_shape=(28, 28, 1)))
model.add(MaxPooling2D((2, 2)))

# 합성곱 + 풀링 블록 2
model.add(Conv2D(64, (3, 3), activation='relu'))
model.add(MaxPooling2D((2, 2)))

# 합성곱 블록 3
model.add(Conv2D(64, (3, 3), activation='relu'))

# 완전연결층
model.add(Flatten())
model.add(Dense(64, activation='relu'))
model.add(Dense(10, activation='softmax'))

model.summary()
```

> `input_shape`는 **Sequential 모델의 첫 번째 층에만** 지정한다.  
> `Flatten()`은 Dense 층 직전에 반드시 삽입한다.

### [4] 컴파일

```python
model.compile(
    optimizer=optimizers.SGD(0.01, momentum=0.9),
    loss='sparse_categorical_crossentropy',
    metrics=['accuracy']
)
```

> `'sgd'` 문자열로도 가능하지만, 강의에서는 **학습률 0.01, 모멘텀 0.9**를 명시적으로 지정

### [5] 훈련

```python
model.fit(train_imgs, train_labels, epochs=5)
```

### [6] 예측 및 인식률 계산

```python
result = model.predict(test_imgs)

# 첫 번째 테스트 이미지 결과 확인
print(result[0])
print('인식 결과: ', np.argmax(result[0]))

# 오인식 이미지 리스트 추출 및 인식률 계산
err_imgs, err_labels = [], []
for i in range(10000):
    lbl = np.argmax(result[i])
    if lbl != test_labels[i]:
        err_imgs.append(test_imgs[i])
        err_labels.append('{}-->{}'.format(test_labels[i], lbl))

print('인식률 = ', (10000 - len(err_labels)) / 10000)
```

### [7] 결과 시각화

```python
# 첫 25개 테스트 이미지 + 인식 결과
plt.figure(figsize=(6, 6), tight_layout=True)
for i in range(25):
    plt.subplot(5, 5, i+1)
    plt.xticks([]); plt.yticks([]); plt.grid(False)
    timg = test_imgs[i].reshape(28, 28)
    plt.imshow(timg, cmap=plt.cm.gray_r)
    plt.title('{}'.format(np.argmax(result[i])))
plt.show()

# 첫 25개 오인식 이미지 (실제→예측 표시)
plt.figure(figsize=(6, 6), tight_layout=True)
for i in range(min(25, len(err_labels))):
    plt.subplot(5, 5, i+1)
    plt.xticks([]); plt.yticks([]); plt.grid(False)
    timg = err_imgs[i].reshape(28, 28)
    plt.imshow(timg, cmap=plt.cm.gray_r)
    plt.title(err_labels[i])
plt.show()
```

---

## 6. 핵심 공식 요약 (시험 대비)

| 공식 | 수식 |
|------|------|
| **합성곱 출력 크기** | $S_{out} = \lfloor (S_{in} - S_f + 2P) / stride \rfloor + 1$ |
| **파라미터 수** | $(S_f \times S_f \times C_{in} + 1) \times C_{out}$ |

---

## 7. 기출 퀴즈 & 해설

### Q1. 과적합이란?

특정 학습 데이터 집합에 지나치게 의존적으로 학습함으로써 일반화가 잘 이루어지지 않는 문제를 나타내는 것은?

1. 과적합(overfitting)
2. 경사 소멸
3. XOR 문제
4. 교차 엔트로피

**정답: 1**

학습 데이터에만 과도하게 맞춰져 새 데이터에 대한 예측력이 떨어지는 현상이 과적합이다. 해결책으로 드롭아웃, L1/L2 규제 등을 사용한다.

---

### Q2. 심층 신경망 학습 개선 방향으로 옳은 것은?

1. 활성함수는 입력의 전 구간에서 미분 가능한 시그모이드 함수를 사용해야 한다.
2. 연결 가중치는 모두 0으로 초기화하여 훈련한다.
3. 경사 소멸 문제를 개선하기 위해서는 드롭아웃을 활용한다.
4. 적절한 규제를 통해 모델을 단순화하는 것은 과적합 문제를 개선하는 데 도움이 된다.

**정답: 4**

- ❌ 1번: 시그모이드는 포화 구간에서 미분 ≈ 0 → **경사 소멸의 주원인**. ReLU 등으로 교체해야 함
- ❌ 2번: 가중치 전부 0으로 초기화 → 모든 뉴런이 동일하게 학습되어 신경망이 작동하지 않음. Xavier/He 초기화 사용
- ❌ 3번: 드롭아웃은 **과적합** 개선 기법. 경사 소멸 개선은 ReLU 활성함수 교체
- ✅ 4번: L1/L2 규제, 가중치 감쇠 등으로 모델 복잡도를 낮추면 과적합 방지

---

### Q3. CNN 각 단계의 역할로 옳은 것은?

1. 합성곱층: 뉴런의 출력에 비선형 함수를 적용하는 층
2. 풀링층: 이전 단계로부터의 입력을 서브샘플링하여 축소된 규모의 출력을 만드는 단계
3. ReLU층: 분류기의 역할을 담당하는 층
4. 완전연결층: 특징 추출을 담당하는 층

**정답: 2**

- ❌ 1번: **비선형 활성함수 적용**은 ReLU층의 역할. 합성곱층은 특징 추출 담당
- ✅ 2번: 풀링층은 서브샘플링으로 출력 규모를 줄임
- ❌ 3번: **분류기 역할**은 최종 완전연결층(+Softmax). ReLU층은 활성함수 적용 역할
- ❌ 4번: **특징 추출**은 합성곱층의 역할. 완전연결층은 최종 분류 담당

---

### Q4. CNN 출력 크기 계산

32×32 크기의 3채널 입력에 10개의 3×3 필터 적용. 스트라이드 2, 패딩 없음. 이 층의 출력은?

1. 32×32 크기의 10채널 출력
2. 30×30 크기의 3채널 출력
3. 15×15 크기의 3채널 출력
4. **15×15 크기의 10채널 출력**

**정답: 4**

**출력 크기 계산:**

$$S_{out} = \left\lfloor \frac{32 - 3 + 0}{2} \right\rfloor + 1 = \left\lfloor 14.5 \right\rfloor + 1 = 14 + 1 = 15$$

**출력 채널 수:** 필터 개수 = **10채널**

→ 최종 출력: **15×15, 10채널**

---

### Q5. CNN 파라미터 수 계산

32×32 크기의 4채널 입력에 10개의 5×5 필터 적용. 각 필터에 바이어스 포함. 학습 파라미터 수는?

1. **1,010개**
2. 1,000개
3. 250개
4. 102,410개

**정답: 1**

$$\text{파라미터 수} = (5 \times 5 \times 4 + 1) \times 10 = (100 + 1) \times 10 = 101 \times 10 = 1{,}010$$

---

## 8. 실습 핵심 주의사항

| 항목 | 내용 |
|------|------|
| **데이터 reshape** | 2D 이미지(28×28)를 CNN에 넣을 때 채널 차원 포함 3D로 변환: `(N, 28, 28, 1)` |
| **첫 번째 층** | Sequential 모델의 첫 Conv2D에는 반드시 `input_shape` 지정 |
| **Flatten 위치** | 합성곱/풀링 이후, Dense 층 직전에 반드시 삽입 |
| **활성함수 매칭** | 은닉층 → `relu`, 다중 분류 출력층 → `softmax` |
| **Conv2D 기본값** | `strides=(1,1)`, `padding='valid'` (패딩 없음) |
| **MaxPooling2D 기본값** | `strides`는 풀링 필터 크기와 동일, `padding='valid'` |
| **정규화** | 픽셀값 0~255를 `/ 255.0`으로 0~1 범위로 정규화 |
