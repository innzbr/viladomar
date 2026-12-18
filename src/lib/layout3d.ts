/**
 * Footprints of each unit position (the last two digits of the apartment number),
 * traced from the typical floor plan in the sales book. Plan pixels at 1600x950,
 * north is up, the beach is to the east (right).
 */
export const FOOTPRINTS: Record<string, [number, number, number, number]> = {
  "01": [410, 530, 55, 175], "02": [530, 645, 55, 175], "03": [645, 785, 55, 175], "04": [785, 895, 55, 175], "05": [895, 1005, 55, 175], "06": [1005, 1145, 55, 180],
  "11": [530, 645, 185, 305], "10": [645, 785, 185, 305], "09": [785, 895, 185, 305], "08": [895, 1005, 185, 305], "07": [1005, 1145, 180, 305],
  "12": [380, 535, 300, 385], "13": [365, 535, 385, 470], "14": [365, 535, 470, 555], "15": [380, 535, 555, 640],
  "16": [530, 645, 640, 760], "17": [645, 785, 640, 760], "18": [785, 895, 640, 760], "19": [895, 1005, 640, 760], "20": [1005, 1145, 640, 765],
  "26": [410, 530, 770, 890], "25": [530, 645, 770, 890], "24": [645, 785, 770, 890], "23": [785, 895, 770, 890], "22": [895, 1005, 770, 890], "21": [1005, 1145, 765, 890],
};
/** Lift cores and corridors, drawn as neutral volumes. */
export const CORES: [number, number, number, number][] = [
  [410, 530, 185, 300], [410, 530, 640, 760], [410, 1145, 175, 185], [410, 1145, 760, 770], [535, 545, 300, 640],
];
export const PX = 0.12; // metres per plan pixel (100 m of beachfront ≈ 835 px)
export const FLOOR_H = 3.3;
export const CENTER = { x: 755, y: 472 };
export const BEACH_X = 1150; // plan x where the sand starts
