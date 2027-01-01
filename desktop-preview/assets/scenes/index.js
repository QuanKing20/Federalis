// Original office and candidate scene art manifest.
const SCENE_PAINT = {
  "citizen-office": {
    "file": "citizen-office.webp",
    "width": 1600,
    "height": 900,
    "bytes": 26402,
    "sha256": "2fc22bf56fc3ebfab5427c0c1fc26eb664411717961d1d36333c1bd1ebe62757"
  },
  "governor-office": {
    "file": "governor-office.webp",
    "width": 1600,
    "height": 900,
    "bytes": 23698,
    "sha256": "b13c966ca6072f9c27c81e7a3da97ad4e8ab5f4ce7770b9c6c4ebfee4d99670e"
  },
  "legislative-office": {
    "file": "legislative-office.webp",
    "width": 1600,
    "height": 900,
    "bytes": 27490,
    "sha256": "5dabbcfc9ca269ad0b488916281ec8fc4277f36bd52aac39f3c653470494fb0d"
  },
  "justice-institution": {
    "file": "justice-institution.webp",
    "width": 1600,
    "height": 900,
    "bytes": 45684,
    "sha256": "19b06505517786a5d1cad6037ecd8eec54202575381bd6aacdfbb4e932ff8ea8"
  },
  "press-desk": {
    "file": "press-desk.webp",
    "width": 1600,
    "height": 900,
    "bytes": 30734,
    "sha256": "eae08767e7ecd4838bd78dcdca9096b51db795085c92d32546f10f518a5b342b"
  },
  "house-office": {
    "file": "house-office.webp",
    "width": 1600,
    "height": 900,
    "bytes": 32066,
    "sha256": "fcb4af79945825f9cdcb3e7440b16ff317bae46ec6fe8e6aaf4e13dd9a17d612"
  },
  "senate-office": {
    "file": "senate-office.webp",
    "width": 1600,
    "height": 900,
    "bytes": 40846,
    "sha256": "3cdaf520443f78116565447a9ecbe1eaa6894322575c097b87a2900a3a4ccb88"
  },
  "president-office": {
    "file": "president-office.webp",
    "width": 1600,
    "height": 900,
    "bytes": 32532,
    "sha256": "ece9b94808b987695bef176f733b5c0c2c11a24fff055301dab8e9eb9aa0c088"
  },
  "campaign-hq": {
    "file": "campaign-hq.webp",
    "width": 1600,
    "height": 900,
    "bytes": 35942,
    "sha256": "54480248cc6f90ddfa1cd64b98ddc91bce1e7ab089eab95c6306a74b5242c7a5"
  },
  "legislative-chamber": {
    "file": "legislative-chamber.webp",
    "width": 1600,
    "height": 900,
    "bytes": 31304,
    "sha256": "a335d0e12842d27e5c2475d27551015d5f09adba6b8d79005007bc488703f828"
  },
  "judicial-chamber": {
    "file": "judicial-chamber.webp",
    "width": 1600,
    "height": 900,
    "bytes": 19860,
    "sha256": "9c064224cc037d0ed983fd94a4d281135b97c0b74e7b64400c87bed6475bc449"
  },
  "news-room": {
    "file": "news-room.webp",
    "width": 1600,
    "height": 900,
    "bytes": 23136,
    "sha256": "1629d71c86926d18001c01c8e73f205416be1afd34e878f1ee2c4bbe7e409cde"
  },
  "archives": {
    "file": "archives.webp",
    "width": 1600,
    "height": 900,
    "bytes": 115608,
    "sha256": "76abe514dfb902b60d1252f91092622ab28ae51b3b2deb73e48e2d495ed8cd27"
  },
  "national-atlas": {
    "file": "national-atlas.webp",
    "width": 1600,
    "height": 900,
    "bytes": 48984,
    "sha256": "b2a8812b7881096d5afa2795004d4d710c195e1cc90c7ecec60cfb1af71d1083"
  },
  "economic-office": {
    "file": "economic-office.webp",
    "width": 1600,
    "height": 900,
    "bytes": 36418,
    "sha256": "7d7e7a734f08c459b17248fdc0872908adb540d1261a36764dc22f8fb038f29b"
  },
  "power-grid": {
    "file": "power-grid.webp",
    "width": 1600,
    "height": 900,
    "bytes": 56366,
    "sha256": "03a1e82d0b4b98bb72b2ed2ce3443f1d8098f8351b9d4a8591c2966b4e772cf7"
  },
  "drafting-room": {
    "file": "drafting-room.webp",
    "width": 1600,
    "height": 900,
    "bytes": 31018,
    "sha256": "85ff05dcd273e97efe1d1e1dc14d0e0772e1bcdb2199818e3798c64f422a3194"
  },
  "law-library": {
    "file": "law-library.webp",
    "width": 1600,
    "height": 900,
    "bytes": 57188,
    "sha256": "17687a7941c2a8b0b83c879e2765647cd49fed8263686a7c33da7396cc6ff6d7"
  },
  "people-hall": {
    "file": "people-hall.webp",
    "width": 1600,
    "height": 900,
    "bytes": 51496,
    "sha256": "40564963e0e104ae79b469e862defda53d8f78eb6d90224aa52193425bc90cc9"
  },
  "situation-room": {
    "file": "situation-room.webp",
    "width": 1600,
    "height": 900,
    "bytes": 25368,
    "sha256": "7febfd2df5a90b870c96eb5443d67e039daf5cbb1923b161c302c7f3168bb0a3"
  },
  "wide-legislator": {
    "file": "wide-legislator.webp",
    "width": 2400,
    "height": 300,
    "bytes": 111396,
    "sha256": "50b1e5276527fd4628fb9c5620d28f3f058559ecf6a6f1f3e4688aef053cb060"
  },
  "wide-governor": {
    "file": "wide-governor.webp",
    "width": 2400,
    "height": 300,
    "bytes": 105858,
    "sha256": "5516ec9aab459f6467a484e17e3d1ff0fd6cfa067fdfa33afa620def51b3da8b"
  },
  "wide-president": {
    "file": "wide-president.webp",
    "width": 2400,
    "height": 300,
    "bytes": 49662,
    "sha256": "8630a6aae8ae1cba8332bbfa26d7219c7dbdff084645b9669ec6b2580daa0706"
  },
  "wide-desk": {
    "file": "wide-desk.webp",
    "width": 1600,
    "height": 1000,
    "bytes": 212968,
    "sha256": "2f4c8744ddedcd029dccd3b4c81ee1cd6bcecf8e5e0d755b81df978dd20dd5f6"
  },
  "wide-paper": {
    "file": "wide-paper.webp",
    "width": 900,
    "height": 900,
    "bytes": 19044,
    "sha256": "858ed6229dcfa76118a5399c00b7c49ee35a50ee3d3431b7665700ce1fd7c312"
  },
  "wide-hall": {
    "file": "wide-hall.webp",
    "width": 2700,
    "height": 1140,
    "bytes": 299810,
    "sha256": "266f4e3ad8ac6e4de01ddc1bc557baac7f39b5a282f617ba34c1d6b52901eb33"
  }
};
