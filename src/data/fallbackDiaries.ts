import { DEFAULT_PBKDF2_ITERATIONS, DEFAULT_QUIZ_SALT } from '../lib/crypto';
import type { ResolvedDiary } from '../lib/microcms';

/**
 * microCMS の環境変数 (MICROCMS_SERVICE_DOMAIN / MICROCMS_API_KEY) が
 * 未設定のときに使用するフォールバックデータ（既存の暗号化日記3件）。
 */
export const fallbackDiaries: ResolvedDiary[] = [
  {
    kind: 'encrypted',
    slug: 'tutorial',
    title: 'チュートリアル',
    date: '2026-09-26',
    quizLabel: 'くそ判じ絵',
    quizDifficulty: '★☆☆☆☆',
    quizQuestion: '',
    quizImageUrl: '/images/quiz/001.png',
    ciphertext:
      'dR4xHsWZxTVdb0A6WZpSnuJrwYBevJjXc7BhLezw8BHzEa+QThrxOZ10iNEow4m2bRC0BbOw0VGZuQsBmYvpYuPRaLavhgnYKEuiIJzDsbL/rb9vu7zVxttujz7UbRq7h+wW7PCDufZwCghC6Tfo9SwuctfataiqEYwZQ+IrZpexyCl9BUeiaq1lPM0aCL5+wnADdI5FJI6T4jlxH4s+srNVufu7sqhpJGOmYuBud5UH8pRG8dyYqodRBoUmeffQkGFBgy8VeWNNO+y5G7WhKKuoPbbtztsFSHrscpSGsVnLY95Vi8IbSMvaY5BpGK6ia0j8XI6KB695qNpAiPPf2yEOSQfdV+MG7Ury2Z8EUnjlhmNs4vQ0iz4hJJdj36VbzVS2dzkW4uTN3czUUi1ppTMU+GwWydt2mpIWU2Cf3x5lMG0/xNi8QOE4LCHyqpaYgNDLUKt/38NSwLIufBu5DW46RLktW4LBoaeTN+ZMFrPUbc9BbrK4pQWG7AcRmB++TrPSIilnEZX9jEewobfT4o6M+DPChf4Z5y2tU0bP65G4ol/oILBtZidg1C8A9Ie9Y6k1qqd2O98ARrGnh+7K76CU0jwEI9h2wodz1hefun2dQzgQt+JAw36z/Cy5WYnd/aUfj03FRNKXHfrvkWMOKyIAJUTpp7ObSm2pirZtDTb4P1DMKBidQNzQJZjd9m/OINei58O7gBNvdIv7qR9Xl7VPWNVHbwjtlEkuySYjyIV1MkfZ6s8vVbLehXms8yu6vi1rFEs1rygJY0mENaCmgQie4832ZzZmAUYkTx4QflR0iXGL71gd1y27Ko8lKyTwygJJH9wCrR5OlQ260k9AkRlcgonZf7bGftZRbi4m7dG7zREcyOh0r1n2pk90bv6F8DwgbbiaaDAq1ZppmNfDsQCA6dshsLEaiyyMrwEyvvZD1WwEi1iLIR0b6C3emZxW8aw+tPxCXmFI62BKjYRRb3MDId5xyUzPZ3A3uqPE5oLkt7AA818pvp+La/DfK/O+n7/wJ+uJZ9c9n/cjSrdYB5iCcZTpsQhCndJ3ONuCM1xD5Z8lO/3579h7Bdj1TvwvVFYGJIwA81NirMLd5Tb0b/gx',
    salt: DEFAULT_QUIZ_SALT,
    iterations: DEFAULT_PBKDF2_ITERATIONS,
  },
  {
    kind: 'encrypted',
    slug: '2026_09_26',
    title: '難しめの問題なら誰も見ないし多少邪悪を書いてもいいよね',
    date: '2026-09-26',
    quizLabel: 'くそ判じ絵',
    quizDifficulty: '★★★☆☆',
    quizQuestion: '',
    quizImageUrl: '/images/quiz/002.png',
    ciphertext:
      '/+aNIdJwrahcw8UZUY+/2Ank64DOsVFjcfjqQ27EAfSBPEYbWQ3zdMLiOWS5/ING8A4d33rzli1iTFrh0BuyxevHjdC2oJLUaydsyIcmo1cPJJhqjpWdlxwx0sYJtHJrOudWthX3cWMQgnwjRQDi1n0YL/KcCUlrMKYyVOoRnVkyhzqaxY5HPCyGGyUeZsPngs/xiQEvvpCtbtA2mh3x9ssdPcwarap/ftwaZ7IJ/9kJsTUajOCCMrqak5lZlg8hBp4J4pJJSeXhT4ibmUDaSoFurXdGfIXIGqPAN8hkrqqkRSgtpIVCESwQ3oqRIRG2kYzTB+56FF87nPiadhzxTNpMr7txzitAeNxfqerOIhH9HQKyra+eG8Mo78C+pJOFLtHM746hDiFRTaBzlqN9kK4XyCxg2cQEPFnWEAqm5oR2TBqugzhDxguVhx8XBNfF921WD8SjfS9Im6KoEdJVOHXv8JVMFqV82eBCKT+HwzzKHRNzFXiwPuLrt2BFY+8sSvdkun4AK5z1+ZnpsvdTylx2EzFc7kX09NZnuhF7OuicP6ld//bEwhQzTybByo3ARG6RVRaSw/vTbDi/ZDuxezrwVOPhIOH7Czf2bSOa2T/BvYN/eGQZpsjljJLqinwAQ+rgrClGK8xMLLVY3OswdlZQgxO+pXn/iwX4HoaTQ8sQlAUsmXCDREBxdHNyVPNEVmhnMSBslZUvWmEuXIXEuT65OYGf/nvY0f14NnSiZm6C2i7oMdf0SccoZwksPmLEGEvn+AnGm2OF/i2kMrFTlmJPhaU4xqZ1p0/ioqfh0LXnIv1YTi9Ex6GAIMH6xOSWuuR/Wvl2/6K6KdbrPZllWMJU6Q==',
    salt: DEFAULT_QUIZ_SALT,
    iterations: DEFAULT_PBKDF2_ITERATIONS,
  },
  {
    kind: 'encrypted',
    slug: '2026_09_30',
    title: '[特にタイトルが思い浮かばない]',
    date: '2026-09-30',
    quizLabel: 'くそなぞなぞ',
    quizDifficulty: '★★★☆☆',
    quizQuestion:
      'めちゃめちゃ砂漠に見えるけど実際はそうではないという場所どーこだ？',
    quizImageUrl: '',
    ciphertext:
      '+UD+hlw885r0FISboNJw0Ry1x+VeQD0w2FA6f2R2L8GmC3hYuZDwBh2O3cGPOrFFF56skvexfKh3GiThakVDmB851d2aG+yAMTMyLVTJL0dWoK/F44VHSeN2pXp3jSfc025ZihJQZMcOBfh1QJcfaL7J8U9fPXvRaRown9OKcI1WaxgZ0xDJ9fRbb3z5PdzMcJ2JLa9SNNYC60aBRfh5luuB7hg8gIDFGqBiiQx4lF7f3DhOPI3ubRu2DsnpYBH4eVfkWkVpRUrij1Yy1VhGBIMgGUM6QEzyWQ8mpBVPC7zbByOCFVNTS++FUkKML4wV+wBbBjzacUdoEPmH4sSg3hHqa5jQtzabxKKh3Bmert5CYUStvzJQYXNdiDg5cfR/twMyLHcGetkKWlMmiCO4wYRdxxBDq6odLsP7BgDDGhMy1pCHuBHVPHadub8onXmQlHbLfJQoShVO0+E/ws/gPs46cIhAAtHdTjEci2yxlAQ8q9+Oj5RYn+OW1Gg+w40nFO99dTsQbrPKyduIQQSB1CUeAgOAgajwMM7QYC/bWDwKCHf33rAeKmuzyWypF7qg0TifFvP11BO5/Ks+NCkoqBigLyqsy/wXjInuKC7pyncfGT2Xebv23vPYIstr9x7HM3+cbNQn7EC/6df8N5iqDOoBmPYW/T+4fArQ6gIRYJXnrf6lGorN7qq4Bu2vLXKVbPIa7g9eJEsPqzcNYRliLFyv/SztFfeLBa97bsYXBKPBnkz3Hsbb1NttZ2hzNCmQJDtLzdRJDc5ucv2k2stpyGhLtcX25vAKswZrEApruX7iQeZrRmnH0jAxJTgI9YA/GoIiM/89rheIfCwEDdsigc8Pxu5WOSTjSvE3QJYtuEHvbL4Zv75KJBInSZzZOT22axsFq/MzOYxtd4ecK3xrZHh2HPKLAMdz/nnpelKBxA5DWgupsFxq0/8IYzZNPUk6irqLE1TM4UknCMOeN7kXdPkNIu+z+C8Qx5kwQ8irYZAr5YYY1PPiiXaKF+zKoq90AldrmR5MEyP6hzZ3xG6DIrOJvf0I3nh8KebrthBMRbmGz6WCrPvyOjjk7Om5Oo7YWdpaLZrAI5dDjPalOYc7kXERc1vUaWVdtlCP4n7CrH5Uy5msQVJbP2765/7OMYtNWD94S0mzyj9Fif2W+A==',
    salt: DEFAULT_QUIZ_SALT,
    iterations: DEFAULT_PBKDF2_ITERATIONS,
  },
];
