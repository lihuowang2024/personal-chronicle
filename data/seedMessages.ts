// 留言墙静态种子备份（由部署脚本自动生成，请勿手动编辑）
// 云端留言与本地累积备份按 ts-seed 去重合并，只增不减，
// 即使云端服务波动，历史留言仍永久保存在仓库里。
export interface GuestMessage {
  id?: string;
  nick: string;
  text: string;
  seed: number;
  style: number;
  ts: number;
  key?: string;
}

export const seedMessages: GuestMessage[] = [{"nick": "单", "text": "火杀", "seed": 1056098088, "style": 0, "ts": 1796187016430}, {"nick": "匿名访客", "text": "梅姨是谁", "seed": 304587844, "style": 0, "ts": 1796187927975}];
