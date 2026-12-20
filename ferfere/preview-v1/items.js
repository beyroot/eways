const products = [
  {
    "id": "0-5",
    "name": "گوشی سامسونگ",
    "model": "Galaxy S25 FE 5G",
    "title": "گوشی موبایل سامسونگ مدل Galaxy S25 FE 5G دو سیم کارت ظرفیت 256 گیگابایت و رم 8 گیگابایت",
    "url": "https://ferfere.com/product/گوشی-موبایل-سامسونگ-مدل-galaxy-s25-fe-5g-دو-سیم-کارت-ظرفیت-256-گیگابایت-و-رم-8-گیگابایت"
  },
  {
    "id": "1-17",
    "name": "هدفون اپل",
    "model": "AirPods Pro 3",
    "title": "هدفون بلوتوثی اپل مدل AirPods Pro3",
    "url": "https://ferfere.com/product/هندزفری-بلوتوثی-اپل-مدل-airpods-pro3"
  },
  {
    "id": "2-0",
    "name": "ساعت هوشمند شیائومی",
    "model": "Redmi Watch 5 Active",
    "title": "ساعت هوشمند شیائومی مدل Redmi Watch 5 Active",
    "url": "https://ferfere.com/product/ساعت-هوشمند-شیائومی-redmi-watch-5-active-global-مدل-m2351w1"
  },
  {
    "id": "3-0",
    "name": "پاوربانک کیو سی وای",
    "model": "QCY PB20A • 45W",
    "title": "پاوربانک کیو سی وای 45 وات مدل PB20A ظرفیت 20000 میلی آمپر ساعت",
    "url": "https://ferfere.com/product/پاوربانک-کیو-سی-وای-45-وات-مدل-pb20a-ظرفیت-20000-میلی-آمپر-ساعت"
  },
  {
    "id": "4-4",
    "name": "اسپیکر جی بی ال",
    "model": "JBL Charge 6",
    "title": "اسپیکر بلوتوثی جی بی ال مدل CHARGE6",
    "url": "https://ferfere.com/product/اسپیکر-بلوتوثی-جی-بی-ال-مدل-charge6"
  },
  {
    "id": "5-1",
    "name": "لپ‌تاپ لنوو",
    "model": "IdeaPad 1 15IGL7",
    "title": "لپ تاپ لنوو 15.6 اینچی HD مدل Intel N4020 - Ideapad 1 15IGL7 رم 4GB حافظه 256GB SSD گرافیک Integrated",
    "url": "https://ferfere.com/product/لپ-تاپ-لنوو-156-اینچی-hd-مدل-intel-n4020---ideapad-1-15igl7-رم-4gb-حافظه-256gb-ssd-گرافیک-integrated"
  },
  {
    "id": "1-5",
    "name": "هدفون بلوتوثی",
    "model": "P9",
    "title": "هدفون بلوتوثی مدل P9",
    "url": "https://ferfere.com/product/هدفون-بلوتوثی-مدل-p9"
  },
  {
    "id": "0-11",
    "name": "گوشی شیائومی",
    "model": "Redmi Note 15",
    "title": "گوشی موبایل شیائومی مدل Redmi Note 15 دو سیم کارت ظرفیت 256 گیگابایت و رم 8 گیگابایت",
    "url": "https://ferfere.com/product/گوشی-موبایل-شیائومی-مدل-redmi-note-15-دو-سیم-کارت-ظرفیت-256-گیگابایت-و-رم-8-گیگابایت"
  },
  {
    "id": "2-1",
    "name": "مچ‌بند شیائومی",
    "model": "Smart Band 10",
    "title": "ساعت هوشمند شیائومی Smart Band 10",
    "url": "https://ferfere.com/product/ساعت-هوشمند-شیائومی-smart-band-10-مدل-m2459b1"
  },
  {
    "id": "4-3",
    "name": "اسپیکر جی بی ال",
    "model": "JBL Clip 5",
    "title": "اسپیکر بلوتوثی جی بی ال مدل clip 5",
    "url": "https://ferfere.com/product/اسپیکر-بلوتوثی-قابل-حمل-جی-بی-ال-مدل-clip-5"
  },
  {
    "id": "3-1",
    "name": "پاوربانک تسکو",
    "model": "TP 926 • 22.5W",
    "title": "پاوربانک تسکو 22.5 وات مدل TP 926 ظرفیت 10000 میلی آمپر ساعت",
    "url": "https://ferfere.com/product/پاوربانک-تسکو-225-وات-مدل-tp-926-ظرفیت-10000-میلی-آمپر-ساعت"
  },
  {
    "id": "1-7",
    "name": "هدفون انکر",
    "model": "Soundcore Liberty 4 NC",
    "title": "هدفون بلوتوثی انکر مدل Soundcore Liberty 4 NC A3947",
    "url": "https://ferfere.com/product/هدفون-بی-سیم-انکر-مدل-soundcore-liberty-4-nc-a3947"
  },
  {
    "id": "5-0",
    "name": "لپ‌تاپ لنوو",
    "model": "V15-IGL",
    "title": "لپ تاپ لنوو مدل Intel N4020 - V15-IGL رم 4GB حافظه 256GB SSD گرافیک Integrated",
    "url": "https://ferfere.com/product/لپ-تاپ-لنوو-مدل-intel-n4020---v15-igl-رم-4gb-حافظه-256gb-ssd-گرافیک-integrated"
  },
  {
    "id": "1-0",
    "name": "هندزفری کیو سی وای",
    "model": "QCY T13 ANC2",
    "title": "هدفون بلوتوثی کیو سی وای مدل T13 ANC2",
    "url": "https://ferfere.com/product/هندزفری-بلوتوثی-کیو-سی-وای-مدل-t13-anc2"
  },
  {
    "id": "0-2",
    "name": "گوشی سامسونگ",
    "model": "Galaxy A17",
    "title": "گوشی موبایل سامسونگ مدل Galaxy A17 دو سیم کارت ظرفیت 128 گیگابایت و رم 4 گیگابایت",
    "url": "https://ferfere.com/product/گوشی-موبایل-سامسونگ-مدل-galaxy-a17-دو-سیم-کارت-ظرفیت-128-گیگابایت-و-رم-4-گیگابایت"
  }
];
