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

export const seedMessages: GuestMessage[] = [{"nick": "单", "text": "火杀", "seed": 1056098088, "style": 0, "ts": 1796187016430}, {"nick": "匿名访客", "text": "梅姨是谁", "seed": 304587844, "style": 0, "ts": 1796187927975}, {"nick": "赵&贾", "text": "李白，纵酒放歌可尽兴吗?\n李世民，贞观盛景可长存吗?\n李广，弯弓射虎无憾吗?\n李时珍，遍尝百草心安吗?\n李清照，词寄悲欢可释怀吗?\n李自成，逐鹿中原可得志吗?\n李煜，故国月明可回首吗?\n李大钊，赤心报国可如愿吗？\n李冰，江安万顷可无悔吗?\n李冠峤，你找到那个为你擦去泪水的人了吗?", "seed": 1897944371, "style": 3, "ts": 1796207182204}, {"nick": "白日做梦", "text": "无法阻止自己落俗，但浪漫不死", "seed": 639032465, "style": 1, "ts": 1796210664496}];
