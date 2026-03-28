# 栄養素検索アプリ 設計・実装ドキュメント

## 目的
- 栄養素検索ができる Web アプリを開発する
- 同一 API を使った iOS アプリを開発する
- 広告・サブスクにより収益化する
- DDD を採用し、保守性・拡張性を高める

---

## 技術スタック

### Backend
- NestJS
- TypeScript
- PostgreSQL
- DDD（軽量・実践型）

### Frontend
- Svelte

### iOS
- SwiftUI
- REST API 連携

---

## MVP 要件（最小機能）

### 機能
- 食品名検索（部分一致）
- 食品の栄養素一覧表示
- 栄養素条件検索
  - 例：たんぱく質 >= 10g
- 栄養素はすべて 100g あたりで統一

### 画面
- 検索画面
- 食品詳細画面

---

## ドメイン設計（DDD）

### 境界づけられたコンテキスト
- NutritionContext

### エンティティ

#### Food
- id
- name
- category

#### Nutrient
- id
- name（protein, fat, vitaminC 等）
- unit（g, mg, kcal）

### 値オブジェクト

#### FoodName
- value: string
- バリデーション（空文字 NG / 最大長）

#### Amount
- value: number
- unit: string

### 集約（Aggregate）

FoodAggregate
├ Food
└ FoodNutrient[]

#### FoodNutrient
- nutrient
- amount

### ドメインサービス

#### NutritionSearchService
- 栄養素条件に基づいて食品を検索する

---

## アーキテクチャ構成（NestJS）

src/
├ domain/
│ └ food/
│ ├ food.entity.ts
│ ├ nutrient.entity.ts
│ ├ value-objects/
│ ├ repositories/
│
├ application/
│ └ food/
│ ├ search-food.usecase.ts
│
├ infrastructure/
│ ├ prisma/
│ └ repositories/
│
├ presentation/
│ └ controllers/

---

### Repository Interface

```ts
export interface FoodRepository {
  searchByName(name: string): Promise<FoodAggregate[]>;
  searchByNutrient(
    nutrient: string,
    min: number
  ): Promise<FoodAggregate[]>;
}
```

---

## DB 設計（PostgreSQL）

foods (
  id UUID PRIMARY KEY,
  name TEXT,
  category TEXT
)

nutrients (
  id UUID PRIMARY KEY,
  name TEXT,
  unit TEXT
)

food_nutrients (
  food_id UUID REFERENCES foods(id),
  nutrient_id UUID REFERENCES nutrients(id),
  amount NUMERIC
)

---

## API 設計

- GET /foods?name=banana
- GET /foods?nutrient=protein&min=10
- GET /foods/:id

---

## Application Layer（UseCase）

```ts
export class SearchFoodUseCase {
  constructor(private foodRepo: FoodRepository) {}

  execute(query: SearchQuery) {
    return this.foodRepo.search(query);
  }
}
```

※ Controller は UseCase を呼ぶだけにする

---

## Frontend（Svelte）

### ページ構成
- /search
- /food/[id]

### API 通信

```ts
fetch('/api/foods?nutrient=protein&min=10')
```

---

## iOS（SwiftUI）

### 構成
- View
- ViewModel
- APIClient

### APIClient 例

```swift
struct Food: Decodable {
  let id: String
  let name: String
  let nutrients: [Nutrient]
}
```

---

## 収益化設計

### フェーズ別
- フェーズ1: 広告（AdMob）
- フェーズ2: 月額サブスク（¥300〜500）
  - 詳細栄養素表示
  - CSV エクスポート
- フェーズ3: B2B / API 提供

### DDD での有料制御
- UserPlan
  - FREE
  - PREMIUM
- ドメイン層で制御し、UI は表示切替のみ

---

## 開発ロードマップ（現実的）

- フェーズ1（1〜2ヶ月）
  - ドメイン設計
  - NestJS API
  - 食品検索
- フェーズ2（1ヶ月）
  - Svelte UI
  - デプロイ（Vercel + Railway）
- フェーズ3（1ヶ月）
  - iOS アプリ
  - App Store 申請
- フェーズ4
  - 広告導入
  - 改善ループ

---

## 実装の開始手順（リポジトリ作成から）

1. 新規リポジトリを作成
   - GitHub で空のリポジトリを作る
   - ローカルで `git init` し、`origin` を設定

2. NestJS プロジェクトを作成
   - API サーバの最小構成を作る
   - DDD のフォルダ構成を先に用意

3. DB（PostgreSQL）を用意
   - `foods`, `nutrients`, `food_nutrients` を作成

4. API 実装（MVP）
   - 食品名検索
   - 栄養素条件検索
   - 食品詳細

5. Svelte フロントの実装
   - 検索画面
   - 詳細画面

6. iOS 実装
   - Web API を共通利用

7. 収益化の導入
   - 広告 → サブスク

---

## Claude Code に渡す指示（例）

- 「この `nutrition-app-doc.md` を前提に、NestJS の最小構成を作って」
- 「Repository / UseCase / Controller までの雛形を実装して」
- 「DB スキーマと Prisma をセットアップして」

