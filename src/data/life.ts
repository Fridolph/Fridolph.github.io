import type { Hobby } from "../types";

/**
 * 兴趣爱好图片位
 * 把 OSS 图片地址填进对应条目的 image，即可替换默认的插画占位；
 * 建议使用 1600×1000 左右的 16:10 横图，页面会以 cover 方式居中裁切。
 * imageAlt 用于无障碍描述；留空时会自动生成“羽毛球主题图片”。
 */
export const hobbies: Hobby[] = [
  {
    index: "01",
    name: "羽毛球",
    english: "BADMINTON",
    description: "跑动，挥拍，在来回之间把注意力交还给身体。",
    image: "",
    imageAlt: "",
  },
  {
    index: "02",
    name: "棒球",
    english: "BASEBALL",
    description: "守住自己的位置，也相信队友；喜欢它的等待与突然加速。",
    image: "",
    imageAlt: "",
  },
  {
    index: "03",
    name: "摄影",
    english: "PHOTOGRAPHY",
    description: "为一束光、一段街景，按下一个不着急的暂停。",
    image: "",
    imageAlt: "",
  },
  {
    index: "04",
    name: "音乐",
    english: "MUSIC",
    description: "专注、通勤与散步时，给日常换一种背景色。",
    image: "",
    imageAlt: "",
  },
  {
    index: "05",
    name: "旅行",
    english: "TRAVEL",
    description: "换一条路线走路，也换一种目光看熟悉的生活。",
    image: "",
    imageAlt: "",
  },
  {
    index: "06",
    name: "阅读",
    english: "READING",
    description: "在技术之外读书，让另一种目光校正自己的判断。",
    image: "",
    imageAlt: "",
  },
];
