// 統一的檔案位置。要換位置時改這裡，或用環境變數覆蓋。
import { join } from 'node:path';

/** 雲端硬碟上的「作品集網站」資料夾：素材整理在這裡，表單也只有這一份 */
export const DRIVE_DIR = process.env.PORTFOLIO_DRIVE ?? 'G:/我的雲端硬碟/15.作品集網站';
/** 唯一的作品表單：make:form 會覆蓋它，import:form 預設讀它 */
export const FORM_PATH = join(DRIVE_DIR, '網站作品表單.xlsx');
/** 原始影片資料夾（作品影片及圖片） */
export const SRC_VIDEOS = process.env.PORTFOLIO_SRC ?? 'C:/Users/USER/Desktop/Claude/作品影片及圖片';
/** 原始圖片資料夾（作品及資料/作品集圖檔） */
export const SRC_IMAGES = process.env.PORTFOLIO_IMAGES ?? 'C:/Users/USER/Desktop/Claude/作品及資料/作品集圖檔';
