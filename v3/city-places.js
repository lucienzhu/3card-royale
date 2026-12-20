// One entry per physical face, in SZLandmarks order. Keep the destination
// (GCJ-02 for Amap) separate from the pin (WGS84 for the local map).
// Source keys after each record: Amap place ID or OpenStreetMap way/node.
// Second keys identify a separate landmark or a geotagged Commons photo.
window.SZCityPlaces = [
  {lng:113.908482,lat:22.471806,to:[113.913338,22.468754],zh:"蛇口国际邮轮母港",en:"Shekou Cruise Homeport"}, // 0 · B0J2OUIRB6
  {lng:114.278378,lat:22.570246,to:[114.278706,22.585298],zh:"盐田海鲜食街",en:"Yantian Seafood Street"}, // 1 · BZ7KPF006O / B02F38I837
  {lng:113.806778,lat:22.630476,to:[113.811840,22.627554],zh:"深圳宝安国际机场T3航站楼",en:"Shenzhen Airport Terminal 3"}, // 2 · B0FFFZRC7K
  {lng:114.356112,lat:22.681144,to:[114.361085,22.682131],zh:"比亚迪北站（坪山云巴）",en:"BYD North SkyShuttle Station"}, // 3 · BV09079172 / B02F37VLYX
  {lng:113.960234,lat:22.471811,to:[113.954013,22.499650],zh:"深圳湾公园日出剧场观景平台",en:"Sunrise Theater Lookout"}, // 4 · B0FFIXSUDN / B02F38JQZX
  {lng:113.861959,lat:22.542954,to:[113.866592,22.542540],zh:"腾讯云海大厦1栋公交站",en:"Tencent Yunhai Tower 1 Bus Stop"}, // 5 · BV09459356 / 腾云中心
  {lng:114.048090,lat:22.543638,to:[114.053198,22.540912],zh:"深圳证券交易所",en:"Shenzhen Stock Exchange"}, // 6 · B02F308NLK
  {lng:114.082316,lat:22.543923,to:[114.087444,22.541239],zh:"赛格广场",en:"SEG Plaza"}, // 7 · B02F3007DC
  {lng:114.114392,lat:22.543864,to:[114.119490,22.541173],zh:"国贸SPRING",en:"Guomao SPRING"}, // 8 · B0FFFDS8J9
  {lng:113.938010,lat:22.580486,to:[113.942888,22.577473],zh:"大疆天空之城",en:"DJI Sky City"}, // 9 · B0FFIGX516
  {lng:114.105451,lat:22.545378,to:[114.110562,22.542693],zh:"地王观光·深港之窗",en:"Diwang Observation Deck"}, // 10 · B0FFF2M634
  {lng:114.101454,lat:22.545662,to:[114.106570,22.542979],zh:"京基100大厦外观打卡点",en:"KK100 Photo Spot"}, // 11 · B0M2YB3MYI
  {lng:114.049834,lat:22.537112,to:[114.054944,22.534389],zh:"平安金融中心云际观光层入口",en:"Free Sky Observation Deck Entrance"}, // 12 · B0JRHUCRK2
  {lng:114.113906,lat:22.547880,to:[114.119005,22.545190],zh:"东门商业步行街",en:"Dongmen Pedestrian Street"}, // 13 · B02F37UMEK
  {lng:114.226904,lat:22.548407,to:[114.231745,22.545548],zh:"中英街关口",en:"Chung Ying Street checkpoint"}, // 14 · B0FFFFATW2
  {lng:114.099381,lat:22.659100,to:[114.102316,22.659965],zh:"华侨城甘坑古镇北门",en:"Gankeng Ancient Town · North Gate"}, // 15 · B0FFK9ULEZ / Gankeng Historic Hakka Town (Shenzhen) 08.jpg
  {lng:114.131673,lat:22.610854,to:[114.136742,22.608150],zh:"大芬油画村1号门",en:"Dafen Oil Painting Village · Gate 1"}, // 16 · B02F37VM2E
  {lng:114.085668,lat:22.744566,to:[114.094559,22.745812],zh:"观澜版画村东1门",en:"Guanlan Printmaking Village · East Gate 1"}, // 17 · B0HRV7ZLK9 / B0FFJRT1JM
  {lng:113.915635,lat:22.544838,to:[113.920495,22.541792],zh:"南头古城南门",en:"Nantou Ancient City · South Gate"}, // 18 · B02F38NJKL
  {lng:114.508882,lat:22.596958,to:[114.513543,22.594059],zh:"大鹏所城南门",en:"Dapeng Fortress · South Gate"}, // 19 · B02F37VP4B
  {lng:114.337904,lat:22.683948,to:[114.342815,22.681227],zh:"大万世居",en:"Dawan Residence"}, // 20 · B02F37VFYL
  {lng:113.988525,lat:22.539753,to:[113.993477,22.537349],zh:"华侨城创意文化园",en:"OCT-LOFT"}, // 21 · B02F37UD4F / OCT LOFT, SHENZHEN (24).jpg
  {lng:113.973920,lat:22.541596,to:[113.978862,22.538666],zh:"深圳欢乐谷大门",en:"Happy Valley · Main Gate"}, // 22 · B02F37U8KO
  {lng:113.970359,lat:22.538452,to:[113.975293,22.535511],zh:"世界之窗入口",en:"Window of the World · Entrance"}, // 23 · B0FFK8V4VO
  {lng:113.912042,lat:22.486521,to:[113.916898,22.483471],zh:"海上世界明华轮",en:"Minghua at Sea World"}, // 24 · B02F38M9ME
  {lng:113.883048,lat:22.544182,to:[113.887927,22.541133],zh:"湾区之光摩天轮",en:"Bay Glory Ferris Wheel"}, // 25 · B0FFMH929J
  {lng:113.945112,lat:22.521252,to:[113.949996,22.518248],zh:"深圳湾体育中心",en:"Shenzhen Bay Sports Center"}, // 26 · B02F37W5RN
  {lng:114.211409,lat:22.698794,to:[114.216285,22.695974],zh:"深圳大运中心",en:"Shenzhen Universiade Center"}, // 27 · B02F37VK2H
  {lng:113.976676,lat:22.536146,to:[113.981624,22.533223],zh:"何香凝美术馆",en:"He Xiangning Art Museum"}, // 28 · B02F30248A
  {lng:114.056710,lat:22.548493,to:[114.061828,22.545783],zh:"深圳市当代艺术与城市规划馆",en:"Museum of Contemporary Art and Urban Planning"}, // 29 · B0FFHDUUA8
  {lng:114.052034,lat:22.550130,to:[114.057147,22.547412],zh:"深圳音乐厅",en:"Shenzhen Concert Hall"}, // 30 · W146867409
  {lng:114.017599,lat:22.627052,to:[114.022655,22.624262],zh:"深圳图书馆北馆",en:"Shenzhen Library North"}, // 31 · B0FFMCOHYV
  {lng:113.981825,lat:22.535895,to:[113.986786,22.532987],zh:"锦绣中华民俗村(北门)",en:"Splendid China North Gate"}, // 32 · B02F38SN3R
  {lng:114.096110,lat:22.545290,to:[114.101231,22.542609],zh:"深圳博物馆同心路馆(古代艺术馆)",en:"Shenzhen Museum, Tongxin Road"}, // 33 · B0FFHGNSHO
  {lng:113.933960,lat:22.519410,to:[113.938915,22.516344],zh:"深圳保利剧院",en:"Shenzhen Poly Theater"}, // 34 · B02F37U61I / W235150407
  {lng:114.554828,lat:22.482734,to:[114.551217,22.483071],zh:"西涌旅游度假区P7停车场",en:"Xichong P7 · Observatory Shuttle"}, // 35 · B0FFMB8W4D / B0FFH20CCU
  {lng:113.938976,lat:22.773760,to:[113.943868,22.770793],zh:"深圳科学技术馆(南门)",en:"Shenzhen Science & Technology Museum · South Gate"}, // 36 · B0LBGC60M8
  {lng:114.054494,lat:22.544239,to:[114.059610,22.541525],zh:"市民广场",en:"Civic Square"}, // 37 · B02F37UAJD
  {lng:113.941608,lat:22.517882,to:[113.946487,22.514871],zh:"中国华润大厦",en:"China Resources Tower"}, // 38 · B0FFHUMTDA
  {lng:114.054793,lat:22.552135,to:[114.055768,22.548946],zh:"莲花山公园南门",en:"Lianhua Hill Park South Gate"}, // 39 · B02F37UEYX / B02F38OXYB
  {lng:114.095935,lat:22.546325,to:[114.101056,22.543644],zh:"荔枝公园西门",en:"Lizhi Park West Gate"}, // 40 · B02F37UD1K
  {lng:114.113808,lat:22.563033,to:[114.120735,22.562873],zh:"洪湖公园东门",en:"Honghu Park East Gate"}, // 41 · B02F37VHRI / HONGHU PARK, SHENZHEN (89).jpg
  {lng:113.946433,lat:22.513280,to:[113.946065,22.511633],zh:"深圳人才公园西门",en:"Shenzhen Talent Park West Gate"}, // 42 · B0FFITA9XG / W736632011
  {lng:114.165550,lat:22.578639,to:[114.168404,22.568352],zh:"仙湖植物园总站",en:"Fairy Lake Botanical Garden Bus Terminal"}, // 43 · BV10405156 / Lake Xian in Shenzhen.jpg
  {lng:114.188793,lat:22.570999,to:[114.195839,22.589735],zh:"梧桐山风景名胜区北门",en:"Wutong Mountain North Gate"}, // 44 · B02F37VMLK / W275168893
  {lng:113.828999,lat:22.596485,to:[113.833999,22.593516],zh:"宝安西湾红树林公园",en:"Bao’an Xiwan Mangrove Park"}, // 45 · B0FFG7LLXC
  {lng:113.952016,lat:22.748357,to:[113.954259,22.747402],zh:"光明虹桥公园北门",en:"Hongqiao Park North Gate"}, // 46 · B0LBS5O1ZZ / Hongqiao Park, Guangming District, Shenzhen - 20251213 - 5.jpg
  {lng:114.303971,lat:22.597554,to:[114.308826,22.594753],zh:"大梅沙海滨公园西北门",en:"Dameisha Beach Park NW Gate"}, // 47 · B0HBGZDS9L
  {lng:114.605219,lat:22.543689,to:[114.571177,22.544965],zh:"杨梅坑",en:"Yangmeikeng",
    approach:["先到杨梅坑，再前往鹿嘴山庄美人鱼洞","From Yangmeikeng, continue to Mermaid Cave at Luzui Resort."]}, // 48 · B0FFFRCZ8O / N12891857676
  {lng:114.529662,lat:22.475539,to:[114.534248,22.472576],zh:"西涌沙滩",en:"Xichong Beach"}, // 49 · B0H0A6QG8V
  {lng:114.543836,lat:22.525044,to:[114.531016,22.528997],zh:"深圳大鹏半岛国家地质公园博物馆",en:"Dapeng Peninsula Geopark Museum"}, // 50 · B02F38J2NO / 117851225.html
  {lng:113.928055,lat:22.480606,to:[113.932914,22.477566],zh:"深圳湾公园灯塔纪念台地",en:"Lighthouse Terrace, Shenzhen Bay Park"}, // 51 · B0FFL3F47C
];
