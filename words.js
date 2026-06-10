const WORDS = {
  uz: {
    4: ["UYGA","KELA","BOLA","QOSH","YOSH","KUCH","SUVI","ODAM","AQLI","TUZI","YERI","QOʻL","BOSH","KOʻZ","OYOQ","QOʻY","DALA","KOʻL","TEPA","TOQQA","ISHI","TILI","YILI","OʻZI","QIZI","TOʻRT","BESH","OLTI","YETI","SONI","NOMI","YUZI","JONI","QANI","HALI","ENDI","YOKI","BERI","KABI","HECH"],
    5: ["ISHCHI","BOLAM","YAXSHI","KITOB","MAKTAB","TOSHKENT","INSON","HAYOT","DUNYO","MILLAT","VATAN","SEVGI","BAXT","QUVONCH","ORZUM","QOʻSHIQ","MUSIQA","TABIAT","SHAHAR","QISHLOQ","MAHALLA","OʻQISH","BILIM","ILMIY","KELAJAK","YOSHLAR","IQTISOD","MADANIYAT","SIYOSAT","HUQUQ"].map(w => w.slice(0,5)),
    6: ["ISHCHI","IQTISOD","MAKTAB","TABIAT","SHAHAR","MAHALLA","OʻQISH","BILIM","KELAJAK","YOSHLAR","SIYOSAT","HUQUQ","MILLAT","VATAN","SEVGI","HAYOT","DUNYO","ORZUM","QOʻSHIQ","MUSIQA"].map(w => w.slice(0,6).padEnd(6,'A')),
    7: ["TOSHKENT","SAMARQAND","BUXORO","NAMANGAN","ANDIJON","FARGONA","XORAZM","QASHQADARYO","SURXANDARYO"].map(w => w.slice(0,7))
  },
  ru: {
    4: ["МАМА","ПАПА","ДОЧЬ","БРАТ","СЕСТР","ДЯДЯ","ТЁТЯ","КОШК","КИТА","СОБК","ДОМА","ГОРЫ","РЕКА","МОРЕ","ЛЕСУ","ПОЛЕ","НЕБО","ЛУНА","ЗВЁЗ","ДЕНЬ","НОЧЬ","УТРО","ВЕСН","ЛЕТО","ОСЕН","ЗИМА","СЛОВ","ТЕКС","КНИГ","СТОЛ"],
    5: ["КНИГА","СТОЛ","ОКНО","ДВЕРЬ","ГОРОД","ЗЕМЛЯ","ВОДА","ОГОНЬ","ВЕТЕР","ОБЛАК","СОЛНЦ","ЛУНА","ЗВЕЗД","ТРАВА","ЦВЕТЫ","ПТИЦА","РЫБА","КОНЬ","ВОЛК","ЛИСА","МЕДВЕ","ТИГРЫ","ЛЕВ","ОРЁЛ","ЗМЕЯ","МЫШЬ","ПАУК","ПЧЕЛА","БАБОЧ","СТРЕК"].map(w => w.slice(0,5)),
    6: ["ШКОЛА","КНИГА","ГОРОД","ЗЕМЛЯ","ВЕТЕР","ОБЛАКО","СОЛНЦЕ","ТРАВА","ЦВЕТОК","ПТИЦА","МЕДВЕД","ТИГРЫ","ОРЛАН","СТРЕЛА","МЫШКА","ПЧЕЛКА","БАБОЧК","ЗАМОК","ДВОРЕЦ","МОСТЫ"].map(w => w.slice(0,6)),
    7: ["ШКОЛЬНИК","УЧИТЕЛЬ","РОДИНА","ПОБЕДА","ЛЮБОВЬ","СВОБОДА","СЧАСТЬЕ","МЕЧТАТЬ","ЗВЕЗДНЫЙ","МОРСКОЙ"].map(w => w.slice(0,7))
  },
  en: {
    4: ["ABLE","ACID","AGED","ALSO","AREA","ARMY","AWAY","BABY","BACK","BALL","BAND","BANK","BASE","BATH","BEAR","BEAT","BEEN","BELL","BEST","BILL","BIRD","BLOW","BLUE","BOAT","BODY","BOMB","BOND","BONE","BOOK","BOOM","BORN","BOTH","BOWL","BURN","CALL","CALM","CAME","CARD","CARE","CASE"],
    5: ["ABOUT","ABOVE","ABUSE","ACTOR","ACUTE","ADMIT","ADOPT","ADULT","AFTER","AGAIN","AGENT","AGREE","AHEAD","AIMED","ALARM","ALBUM","ALERT","ALIEN","ALIGN","ALIKE","ALIVE","ALLAY","ALLEY","ALLOW","ALONE","ALONG","ALTER","ANGEL","ANGER","ANGLE","ANGRY","ANIME","ANNEX","APART","APPLE","APPLY","ARENA","ARGUE","ARISE","ARMED"],
    6: ["ACROSS","ACTING","ACTION","ACTUAL","ADJUST","ADMIRE","ADVICE","AFFECT","AFFORD","ANIMAL","ANSWER","APPEAR","AROUND","ARTIST","ASSIST","ATTACK","ATTEND","AUGUST","AUTHOR","AVENUE","BATTLE","BEAUTY","BEFORE","BELONG","BETTER","BORDER","BOTTLE","BOUGHT","BRIDGE","BRIGHT"],
    7: ["ABANDON","ABILITY","ABSENCE","ACADEMY","ACCOUNT","ACHIEVE","ACQUIRE","ADDRESS","ADVANCE","AGAINST","ALREADY","AMAZING","ANCIENT","ANOTHER","ANYMORE","APPEARS","APPLIED","ARMORED","ARRANGE","ARRIVAL"]
  }
};

// Clean & validate words
Object.keys(WORDS).forEach(lang => {
  Object.keys(WORDS[lang]).forEach(len => {
    WORDS[lang][len] = [...new Set(
      WORDS[lang][len]
        .map(w => w.toUpperCase().trim())
        .filter(w => w.length === parseInt(len))
    )];
  });
});
