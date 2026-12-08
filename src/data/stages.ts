import { StageConfig } from "../types/game";

export const STAGES: StageConfig[] = [
  { id: 1, name: "Bìa Rừng Xanh", monsterName: "Slime Lá Non", monsterType: "slime", isBoss: false, maxHp: 40, enemyAttack: 6, wordLevel: 1 },
  { id: 2, name: "Suối Nắng Mai", monsterName: "Slime Bọt Nước", monsterType: "slime", isBoss: false, maxHp: 50, enemyAttack: 7, wordLevel: 1 },
  { id: 3, name: "Đồi Nấm Đỏ", monsterName: "Nấm Đốm Tinh Nghịch", monsterType: "mushroom", isBoss: false, maxHp: 60, enemyAttack: 7, wordLevel: 1 },
  { id: 4, name: "Gốc Cổ Thụ", monsterName: "Nấm Béo Ú", monsterType: "mushroom", isBoss: false, maxHp: 70, enemyAttack: 8, wordLevel: 1 },
  { id: 5, name: "Hang Dơi Nhỏ", monsterName: "Dơi Tím Mắt Tròn", monsterType: "bat", isBoss: false, maxHp: 85, enemyAttack: 9, wordLevel: 2 },
  { id: 6, name: "Cổng Thành Cổ (BOSS)", monsterName: "Rồng Lửa Tập Sự", monsterType: "dragon", isBoss: true, maxHp: 110, enemyAttack: 11, wordLevel: 2 },
  { id: 7, name: "Đồng Cỏ Gió", monsterName: "Slime Mật Ong", monsterType: "slime", isBoss: false, maxHp: 95, enemyAttack: 9, wordLevel: 2 },
  { id: 8, name: "Vườn Hoa Phép", monsterName: "Nấm Phấn Hoa", monsterType: "mushroom", isBoss: false, maxHp: 105, enemyAttack: 10, wordLevel: 2 },
  { id: 9, name: "Thung Lũng Sương", monsterName: "Dơi Đêm Phép Thuật", monsterType: "bat", isBoss: false, maxHp: 120, enemyAttack: 10, wordLevel: 3 },
  { id: 10, name: "Cầu Vồng Đá", monsterName: "Nấm Khổng Lồ", monsterType: "mushroom", isBoss: false, maxHp: 130, enemyAttack: 11, wordLevel: 3 },
  { id: 11, name: "Tháp Sao Băng", monsterName: "Dơi Hoàng Gia", monsterType: "bat", isBoss: false, maxHp: 145, enemyAttack: 11, wordLevel: 3 },
  { id: 12, name: "Đỉnh Rồng Vàng (BOSS)", monsterName: "Vua Rồng Từ Vựng", monsterType: "dragon", isBoss: true, maxHp: 180, enemyAttack: 12, wordLevel: 3 },
];
