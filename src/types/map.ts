/** 
 * マップ全体のルートデータ構造 
 * 物理データ(areas)と、運営データ(groups)を分離して管理します。
 */
export type MapData = {
  title: string;
  description?: Description;
  image?: MapImage;
  /** 建物や部屋などの物理的な構造データ */
  areas: Area[];
  /** 
   * 文化祭の団体や店舗などの運営データ
   * 毎年ここを差し替えるだけで、場所と団体の紐付けが更新されます。
   */
  groups?: Group[];
};

/** 
 * 説明文の形式（プレーンテキスト、またはMarkdownフラグ付きのオブジェクト）
 * markdown未使用時は最短で、使用しているときはオプション付きで書く
 */
export type Description = string | { content: string; isMarkdown: true };

/** 
 * 画像データ構造
 */
export type MapImage = {
  url: string;
  width: number;
  height: number;
  alt?: string;
  maxScale?: number;
};

/**
 * 座標の制約: x, y は「両方存在する」か「両方存在しない」のいずれかのみ許可
 */
type Coordinates = 
  | { x: number; y: number } 
  | { x?: never; y?: never };

/**
 * 区画・施設 (Space) の詳細定義
 * ※ここには「どの団体が使うか」という情報は持たせず、物理的な属性のみを定義します。
 */
type SpaceBase = {
  /** 部屋番号や固定ID（例: "room_301", "toilet_west_1f"） */
  id: string;
  /** 表示名（例: "3-A", "物理教室"） */
  name: string;
  description?: Description;
  /** 読み仮名や検索キーワード（例: ["3a", "サンエー"]） */
  aliases?: string[];
} & Coordinates;

/** 1. 一般的な部屋・区画 */
export type GeneralSpace = SpaceBase & {
  type?: "general";
  toiletType?: never;
  stairsDirection?: never;
};

/** 2. トイレ */
export type ToiletSpace = SpaceBase & {
  type: "toilet";
  /** トイレの種類（必須） */
  toiletType: "men" | "women" | "both" | "multipurpose";
  stairsDirection?: never;
};

/** 3. 階段 */
export type StairsSpace = SpaceBase & {
  type: "stairs";
  /** 階段の移動可能方向（必須） */
  stairsDirection: "up" | "down" | "both";
  toiletType?: never;
};

/** 4. エレベーター */
export type ElevatorSpace = SpaceBase & {
  type: "elevator";
  toiletType?: never;
  stairsDirection?: never;
};

/** Spaceの総称型 */
export type Space = GeneralSpace | ToiletSpace | StairsSpace | ElevatorSpace;

/**
 * 階層 (Floor) の定義
 */
export type Floor = {
  id: string;
  name: string;
  description?: Description;
  /** 階層ごとの平面図（PNG/SVG） */
  mapImage?: MapImage;
  images?: MapImage[];
  /** この階に存在する物理的な部屋・区画の一覧 */
  spaces?: Space[];
};

/**
 * 複数階層を繋ぐリンク（エレベーター、階段、エスカレーター）
 */
export type VerticalLink = {
  id: string;
  type: "elevator" | "stairs" | "escalator";
  name?: string;
  /** 接続（停止）する階層IDのリスト */
  floors: string[];
};

/**
 * エリア (Area) の定義
 * type: "building" の場合のみ、内部に階層構造(floors)を持つことができます
 */
type AreaBase = {
  id: string;
  name: string;
  description?: Description;
  aliases?: string[];
  images?: MapImage[];
} & Coordinates;

/** 建物エリア */
export type BuildingArea = AreaBase & {
  type: "building";
  /** 階層データ（必須） */
  floors: Floor[];
  /** デフォルトで表示する階のID（指定がない場合は最初の階） */
  defaultFloorId?: string;
  verticalLinks?: VerticalLink[];
};

/** 屋外エリアまたはランドマーク（階層なし） */
export type OtherArea = AreaBase & {
  type: "outdoor" | "landmark";
  floors?: never;
  verticalLinks?: never;
};

/** Areaの総称型 */
export type Area = BuildingArea | OtherArea;

/**
 * 団体・テナント (Group) の定義
 * 【重要】「どの部屋を使用するか」という紐付けはすべてここで管理します。
 */
export type Group = {
  /** 団体固有のID（例: "club_01", "class_1a"） */
  id: string;
  /** 団体名（例: "物理部", "1-A 模擬店"） */
  name: string;
  description?: Description;
  aliases?: string[];
  images?: MapImage[];
  /** 
   * 使用する Space の ID 配列。
   * 複数を指定することで「1-Aと1-Bをぶち抜きで使用」といったケースに対応。
   * 部屋を一切使わない団体の場合は空配列。
   */
  spaceIds: string[];
};