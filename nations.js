// Справочник наций, их цветов и векторных SVG-образов

window.NATIONS_DATA = [
  {
    id: 0,
    name: 'Китай',
    title: 'Мандарин',
    color: '#F2C94C',       // Жёлтый / Императорский золотой
    darkColor: '#D4A72C',
    crossColor: '#FFFDF7',
    skin: '#F5D099',
    // Император/мандарин в традиционной шапке гуаньмао с красным шариком и усами
    renderFace: () => `
      <svg viewBox="0 0 64 64" class="nation-svg">
        <!-- Тень -->
        <circle cx="32" cy="36" r="21" fill="rgba(0,0,0,0.12)"/>
        <!-- Уши -->
        <circle cx="12" cy="38" r="4.5" fill="#E5BE83"/>
        <circle cx="52" cy="38" r="4.5" fill="#E5BE83"/>
        <!-- Лицо -->
        <circle cx="32" cy="37" r="19" fill="#F7D6A3" stroke="#5C3D1E" stroke-width="2"/>
        <!-- Румянец -->
        <ellipse cx="21" cy="41" rx="3.2" ry="2" fill="#F29B8E" opacity="0.6"/>
        <ellipse cx="43" cy="41" rx="3.2" ry="2" fill="#F29B8E" opacity="0.6"/>
        <!-- Глаза и брови -->
        <path d="M20 33 L27 35" stroke="#2C1E14" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M44 33 L37 35" stroke="#2C1E14" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="24" cy="36.5" r="2.1" fill="#2C1E14"/>
        <circle cx="40" cy="36.5" r="2.1" fill="#2C1E14"/>
        <!-- Длинные тонкие усы и улыбка -->
        <path d="M28 44 Q32 47 36 44" fill="none" stroke="#2C1E14" stroke-width="2" stroke-linecap="round"/>
        <path d="M27 43 Q19 44 16 52" fill="none" stroke="#2C1E14" stroke-width="2" stroke-linecap="round"/>
        <path d="M37 43 Q45 44 48 52" fill="none" stroke="#2C1E14" stroke-width="2" stroke-linecap="round"/>
        <!-- Шапка гуаньмао с ушками -->
        <rect x="6" y="19" width="12" height="5" rx="2.5" fill="#2B2B36" stroke="#1A1A22" stroke-width="1.5"/>
        <rect x="46" y="19" width="12" height="5" rx="2.5" fill="#2B2B36" stroke="#1A1A22" stroke-width="1.5"/>
        <path d="M13 26 C13 13 51 13 51 26 Z" fill="#C93B2B" stroke="#5C1912" stroke-width="2"/>
        <rect x="11" y="23" width="42" height="5.5" rx="2.5" fill="#2B2B36" stroke="#1A1A22" stroke-width="1.8"/>
        <circle cx="32" cy="11" r="4" fill="#FFD700" stroke="#8C6500" stroke-width="1.5"/>
        <circle cx="32" cy="25.7" r="2.5" fill="#FFD700"/>
      </svg>
    `
  },
  {
    id: 1,
    name: 'Африка',
    title: 'Вождь зулусов',
    color: '#3D3D46',       // Чёрный / Тёмный графитовый
    darkColor: '#25252B',
    crossColor: '#FFFFFF',
    skin: '#5C3824',
    // Африканский правитель в ярком традиционном венце/короне с геометрическим узором и золотыми кольцами
    renderFace: () => `
      <svg viewBox="0 0 64 64" class="nation-svg">
        <circle cx="32" cy="37" r="21" fill="rgba(0,0,0,0.2)"/>
        <!-- Уши с золотыми серьгами -->
        <circle cx="12" cy="38" r="4.5" fill="#4E2E1D"/>
        <circle cx="52" cy="38" r="4.5" fill="#4E2E1D"/>
        <circle cx="12" cy="43" r="3" fill="none" stroke="#FFD700" stroke-width="2.2"/>
        <circle cx="52" cy="43" r="3" fill="none" stroke="#FFD700" stroke-width="2.2"/>
        <!-- Лицо -->
        <circle cx="32" cy="37" r="19" fill="#633B26" stroke="#2B170C" stroke-width="2"/>
        <!-- Глаза -->
        <circle cx="24" cy="36" r="2.6" fill="#FFFFFF"/>
        <circle cx="40" cy="36" r="2.6" fill="#FFFFFF"/>
        <circle cx="24" cy="36" r="1.5" fill="#1A110B"/>
        <circle cx="40" cy="36" r="1.5" fill="#1A110B"/>
        <!-- Брови -->
        <path d="M20 31 Q24 29 28 31" fill="none" stroke="#1A110B" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M36 31 Q40 29 44 31" fill="none" stroke="#1A110B" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Традиционный белый рисунок на щеках -->
        <path d="M16 40 L20 40 M16 43 L19 43" stroke="#FFF6E5" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M44 40 L48 40 M45 43 L48 43" stroke="#FFF6E5" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Широкая улыбка -->
        <path d="M25 44 Q32 50 39 44 Z" fill="#FFFFFF" stroke="#2B170C" stroke-width="1.6"/>
        <!-- Традиционная высокая корона/шапка с африканским орнаментом -->
        <path d="M13 26 L16 11 L48 11 L51 26 Z" fill="#E65100" stroke="#2B170C" stroke-width="2"/>
        <path d="M15 22 L21 15 L27 22 L32 15 L37 22 L43 15 L49 22" fill="none" stroke="#FFD700" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="12" y="23" width="40" height="4.5" rx="2" fill="#2E7D32" stroke="#1B4D1E" stroke-width="1.5"/>
      </svg>
    `
  },
  {
    id: 2,
    name: 'Европа',
    title: 'Европейский монарх',
    color: '#EFE3D0',       // Светлый / Бежево-кремовый
    darkColor: '#C7B69E',
    crossColor: '#6E5D4F',  // Контрастный тёмно-бежевый крестик на светлом фоне
    skin: '#FFE4CE',
    // Светлокожий европейский король/рыцарь с золотой короной и светлыми усами/волосами
    renderFace: () => `
      <svg viewBox="0 0 64 64" class="nation-svg">
        <circle cx="32" cy="37" r="21" fill="rgba(90,70,50,0.14)"/>
        <!-- Светлые локоны по бокам -->
        <circle cx="13" cy="34" r="6" fill="#E6B84D" stroke="#8C671E" stroke-width="1.6"/>
        <circle cx="51" cy="34" r="6" fill="#E6B84D" stroke="#8C671E" stroke-width="1.6"/>
        <!-- Лицо -->
        <circle cx="32" cy="37" r="19" fill="#FFDFC8" stroke="#6E4E37" stroke-width="2"/>
        <!-- Румянец -->
        <circle cx="20" cy="40" r="3" fill="#F4A298" opacity="0.55"/>
        <circle cx="44" cy="40" r="3" fill="#F4A298" opacity="0.55"/>
        <!-- Голубые глаза -->
        <circle cx="24" cy="35" r="2.5" fill="#2B6CB0"/>
        <circle cx="40" cy="35" r="2.5" fill="#2B6CB0"/>
        <circle cx="24.7" cy="34.3" r="0.9" fill="#FFFFFF"/>
        <circle cx="40.7" cy="34.3" r="0.9" fill="#FFFFFF"/>
        <!-- Брови и пышные усы -->
        <path d="M20 30 Q24 28 28 30" fill="none" stroke="#B88628" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M36 30 Q40 28 44 30" fill="none" stroke="#B88628" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M32 42 C27 40 22 45 20 43 C20 47 27 47 32 44 C37 47 44 47 44 43 C42 45 37 40 32 42 Z" fill="#D9A33A" stroke="#7A5612" stroke-width="1.4"/>
        <!-- Золотая корона с самоцветами -->
        <path d="M13 25 L15 11 L24 19 L32 9 L40 19 L49 11 L51 25 Z" fill="#FFD700" stroke="#8C6200" stroke-width="2" stroke-linejoin="round"/>
        <rect x="13" y="22" width="38" height="4.5" rx="2" fill="#E6AC00" stroke="#8C6200" stroke-width="1.6"/>
        <circle cx="32" cy="18" r="2.4" fill="#E53935"/>
        <circle cx="21" cy="20" r="1.8" fill="#1E88E5"/>
        <circle cx="43" cy="20" r="1.8" fill="#1E88E5"/>
      </svg>
    `
  },
  {
    id: 3,
    name: 'Индейцы',
    title: 'Вождь племён',
    color: '#A86844',       // Коричневый / Терракотовый
    darkColor: '#7D492B',
    crossColor: '#FFF8F2',
    skin: '#C67D52',
    // Индейский вождь в венце из орлиных перьев и боевом раскрасе
    renderFace: () => `
      <svg viewBox="0 0 64 64" class="nation-svg">
        <!-- Веер из перьев позади головы -->
        <g stroke="#3E2211" stroke-width="1.6">
          <ellipse cx="32" cy="12" rx="4.5" ry="11" fill="#F5F5F5"/>
          <ellipse cx="32" cy="8" rx="3.5" ry="4.5" fill="#D32F2F" stroke="none"/>
          <ellipse cx="21" cy="15" rx="4" ry="10" transform="rotate(-24 21 15)" fill="#F5F5F5"/>
          <ellipse cx="19" cy="11" rx="3.2" ry="4" transform="rotate(-24 19 11)" fill="#D32F2F" stroke="none"/>
          <ellipse cx="43" cy="15" rx="4" ry="10" transform="rotate(24 43 15)" fill="#F5F5F5"/>
          <ellipse cx="45" cy="11" rx="3.2" ry="4" transform="rotate(24 45 11)" fill="#D32F2F" stroke="none"/>
          <ellipse cx="13" cy="21" rx="3.8" ry="9" transform="rotate(-48 13 21)" fill="#F5F5F5"/>
          <ellipse cx="51" cy="21" rx="3.8" ry="9" transform="rotate(48 51 21)" fill="#F5F5F5"/>
        </g>
        <!-- Косички по бокам -->
        <rect x="11" y="34" width="5" height="18" rx="2.5" fill="#1F1612"/>
        <rect x="48" y="34" width="5" height="18" rx="2.5" fill="#1F1612"/>
        <!-- Лицо -->
        <circle cx="32" cy="38" r="18" fill="#CE855A" stroke="#4A2815" stroke-width="2"/>
        <!-- Боевой раскрас на щеках -->
        <line x1="17" y1="39" x2="23" y2="39" stroke="#D32F2F" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="41" y1="39" x2="47" y2="39" stroke="#D32F2F" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Глаза и брови -->
        <circle cx="25" cy="35" r="2.2" fill="#1F1612"/>
        <circle cx="39" cy="35" r="2.2" fill="#1F1612"/>
        <path d="M21 31 L28 32" stroke="#1F1612" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M43 31 L36 32" stroke="#1F1612" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Уверенная улыбка -->
        <path d="M27 45 Q32 47.5 37 45" fill="none" stroke="#3E2211" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Повязка с геометрическим орнаментом -->
        <rect x="13" y="23" width="38" height="6" rx="2.5" fill="#29B6F6" stroke="#3E2211" stroke-width="1.8"/>
        <path d="M16 26 L21 23 L26 26 L32 23 L38 26 L43 23 L48 26" fill="none" stroke="#FFD54F" stroke-width="2"/>
      </svg>
    `
  },
  {
    id: 4,
    name: 'Япония',
    title: 'Самурай',
    color: '#EA9AB2',       // Розовый / Сакура
    darkColor: '#C76D88',
    crossColor: '#FFFFFF',
    skin: '#FCE2CC',
    // Самурай в шлеме кабуто с золотым полумесяцем
    renderFace: () => `
      <svg viewBox="0 0 64 64" class="nation-svg">
        <!-- Боковые пластины шлема кабуто (фукигаэси) -->
        <path d="M7 38 L14 21 L20 39 Z" fill="#2D3142" stroke="#151722" stroke-width="2" stroke-linejoin="round"/>
        <path d="M57 38 L50 21 L44 39 Z" fill="#2D3142" stroke="#151722" stroke-width="2" stroke-linejoin="round"/>
        <!-- Лицо -->
        <circle cx="32" cy="38" r="17.5" fill="#FDE4CE" stroke="#4A3427" stroke-width="2"/>
        <!-- Глаза и решительные брови -->
        <path d="M20 33 L28 35" stroke="#1F1916" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M44 33 L36 35" stroke="#1F1916" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="24.5" cy="36.5" r="2.1" fill="#1F1916"/>
        <circle cx="39.5" cy="36.5" r="2.1" fill="#1F1916"/>
        <!-- Улыбка -->
        <path d="M27 45 Q32 48 37 45" fill="none" stroke="#4A3427" stroke-width="2" stroke-linecap="round"/>
        <!-- Купол шлема кабуто -->
        <path d="M13 27 C13 13 51 13 51 27 Z" fill="#2D3142" stroke="#151722" stroke-width="2"/>
        <rect x="12" y="25" width="40" height="4" rx="2" fill="#D32F2F" stroke="#151722" stroke-width="1.6"/>
        <!-- Золотые рога кувагата (полумесяц) -->
        <path d="M32 21 C22 21 15 13 16 7 C20 13 26 16 32 16 C38 16 44 13 48 7 C49 13 42 21 32 21 Z" fill="#FFD700" stroke="#8C6200" stroke-width="1.6"/>
        <circle cx="32" cy="20" r="3" fill="#E53935" stroke="#FFD700" stroke-width="1.4"/>
      </svg>
    `
  },
  {
    id: 5,
    name: 'Индия',
    title: 'Махараджа',
    color: '#F29E52',       // Оранжевый / Шафран
    darkColor: '#CC7629',
    crossColor: '#FFFFFF',
    skin: '#C88A5A',
    // Индийский махараджа в пышном тюрбане с рубином и пером
    renderFace: () => `
      <svg viewBox="0 0 64 64" class="nation-svg">
        <circle cx="32" cy="38" r="20" fill="rgba(0,0,0,0.14)"/>
        <!-- Лицо -->
        <circle cx="32" cy="39" r="17.5" fill="#D19466" stroke="#4D2C16" stroke-width="2"/>
        <!-- Глаза -->
        <circle cx="24.5" cy="36.5" r="2.2" fill="#1F120A"/>
        <circle cx="39.5" cy="36.5" r="2.2" fill="#1F120A"/>
        <!-- Тилак на лбу -->
        <path d="M32 29 L30.2 33 L33.8 33 Z" fill="#D32F2F"/>
        <!-- Закрученные усы и бородка -->
        <path d="M21 43 Q26 47 32 44 Q38 47 43 43" fill="none" stroke="#1F120A" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M28 47 Q32 50 36 47" fill="none" stroke="#4D2C16" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Пышный тюрбан (пагри) -->
        <path d="M12 30 C9 17 22 10 32 13 C42 10 55 17 52 30 C44 25 20 25 12 30 Z" fill="#C2185B" stroke="#560826" stroke-width="2"/>
        <path d="M15 26 Q32 16 49 26" fill="none" stroke="#FFD700" stroke-width="2"/>
        <!-- Перо и брошь с изумрудом -->
        <ellipse cx="35" cy="11" rx="4" ry="7" transform="rotate(18 35 11)" fill="#FFF9C4" stroke="#B28900" stroke-width="1.4"/>
        <circle cx="32" cy="21" r="4" fill="#FFD700" stroke="#7A5200" stroke-width="1.5"/>
        <circle cx="32" cy="21" r="2" fill="#00E676"/>
      </svg>
    `
  },
  {
    id: 6,
    name: 'Рим',
    title: 'Центурион',
    color: '#9B7EDE',       // Фиолетовый / Имперский пурпур
    darkColor: '#7252B8',
    crossColor: '#FFFFFF',
    skin: '#F5CBA7',
    // Римский легионер/центурион в золотом шлеме с красным гребнем
    renderFace: () => `
      <svg viewBox="0 0 64 64" class="nation-svg">
        <!-- Красный гребень шлема (криста) -->
        <path d="M18 17 C18 6 46 6 46 17 Z" fill="#D32F2F" stroke="#6E1212" stroke-width="2"/>
        <rect x="29" y="15" width="6" height="5" fill="#FFD54F" stroke="#7A5600" stroke-width="1.4"/>
        <!-- Лицо -->
        <circle cx="32" cy="39" r="17.5" fill="#F7D2B2" stroke="#593B25" stroke-width="2"/>
        <!-- Нащёчники шлема -->
        <path d="M14 28 L19 28 L21 44 L15 41 Z" fill="#FFD54F" stroke="#7A5600" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M50 28 L45 28 L43 44 L49 41 Z" fill="#FFD54F" stroke="#7A5600" stroke-width="1.8" stroke-linejoin="round"/>
        <!-- Глаза и улыбка -->
        <circle cx="25.5" cy="36.5" r="2.2" fill="#2A1E17"/>
        <circle cx="38.5" cy="36.5" r="2.2" fill="#2A1E17"/>
        <path d="M27 45 Q32 48 37 45" fill="none" stroke="#593B25" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Золотой купол шлема -->
        <path d="M14 29 C14 16 50 16 50 29 Z" fill="#FFD54F" stroke="#7A5600" stroke-width="2"/>
        <path d="M12 29 L32 25 L52 29" fill="none" stroke="#7A5600" stroke-width="2.6" stroke-linecap="round"/>
      </svg>
    `
  },
  {
    id: 7,
    name: 'Мексика',
    title: 'Амиго в сомбреро',
    color: '#76C879',       // Зелёный / Изумруд
    darkColor: '#4B9E4E',
    crossColor: '#FFFFFF',
    skin: '#E0AC7E',
    // Персонаж в широком праздничном сомбреро и с пышными усами
    renderFace: () => `
      <svg viewBox="0 0 64 64" class="nation-svg">
        <!-- Широкие поля сомбреро -->
        <ellipse cx="32" cy="23" rx="28" ry="8" fill="#FFD54F" stroke="#8C5800" stroke-width="2"/>
        <!-- Тулья сомбреро -->
        <path d="M21 22 L25 9 C28 6 36 6 39 9 L43 22 Z" fill="#FFB300" stroke="#8C5800" stroke-width="2"/>
        <!-- Узор на полях сомбреро -->
        <path d="M9 23 L15 20 L21 24 L27 20 L32 24 L37 20 L43 24 L49 20 L55 23" fill="none" stroke="#D32F2F" stroke-width="2" stroke-linejoin="round"/>
        <!-- Лицо -->
        <circle cx="32" cy="40" r="17" fill="#E6B486" stroke="#59381E" stroke-width="2"/>
        <!-- Глаза -->
        <circle cx="25" cy="37" r="2.2" fill="#24150B"/>
        <circle cx="39" cy="37" r="2.2" fill="#24150B"/>
        <!-- Пышные мексиканские усы и улыбка -->
        <path d="M17 44 C22 39 29 41 32 43 C35 41 42 39 47 44 C44 48 36 47 32 45 C28 47 20 48 17 44 Z" fill="#24150B"/>
        <path d="M28 47 Q32 51 36 47" fill="none" stroke="#59381E" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `
  },
  {
    id: 8,
    name: 'Скандинавия',
    title: 'Северный викинг',
    color: '#7CC0E8',       // Голубой / Ледяной фьорд
    darkColor: '#4A92BD',
    crossColor: '#FFFFFF',
    skin: '#FAD7B8',
    // Северный викинг в рогатом шлеме и с рыжей бородой
    renderFace: () => `
      <svg viewBox="0 0 64 64" class="nation-svg">
        <!-- Рога шлема -->
        <path d="M16 24 C7 22 5 12 11 8 C12 14 15 17 20 19 Z" fill="#FFF8E7" stroke="#5C4938" stroke-width="2" stroke-linejoin="round"/>
        <path d="M48 24 C57 22 59 12 53 8 C52 14 49 17 44 19 Z" fill="#FFF8E7" stroke="#5C4938" stroke-width="2" stroke-linejoin="round"/>
        <!-- Рыжая борода и лицо -->
        <path d="M14 36 C14 55 50 55 50 36 Z" fill="#D86020" stroke="#6E2C09" stroke-width="2"/>
        <circle cx="32" cy="36" r="16.5" fill="#FCE0C5" stroke="#5C3B24" stroke-width="2"/>
        <!-- Рыжие усы и борода поверх подбородка -->
        <path d="M15 41 C18 56 46 56 49 41 C43 44 37 42 32 42 C27 42 21 44 15 41 Z" fill="#E06A28" stroke="#6E2C09" stroke-width="1.8"/>
        <!-- Глаза -->
        <circle cx="25" cy="35" r="2.2" fill="#1F2937"/>
        <circle cx="39" cy="35" r="2.2" fill="#1F2937"/>
        <!-- Стальной шлем с наносником -->
        <path d="M14 28 C14 14 50 14 50 28 Z" fill="#8E9BAE" stroke="#374151" stroke-width="2"/>
        <rect x="13" y="25" width="38" height="4.5" rx="2" fill="#64748B" stroke="#374151" stroke-width="1.8"/>
        <rect x="30" y="25" width="4" height="11" rx="1.5" fill="#64748B" stroke="#374151" stroke-width="1.6"/>
      </svg>
    `
  },
  {
    id: 9,
    name: 'Аравия',
    title: 'Восточный эмир',
    color: '#5B7BB4',       // Синий / Кобальт
    darkColor: '#3B568A',
    crossColor: '#FFFFFF',
    skin: '#DEB086',
    // Арабский шейх/эмир в белой куфии с чёрным ободом (игалем) и бородкой
    renderFace: () => `
      <svg viewBox="0 0 64 64" class="nation-svg">
        <!-- Полотна куфии по бокам -->
        <path d="M12 24 L8 50 L21 48 L43 48 L56 50 L52 24 Z" fill="#F8FAFC" stroke="#64748B" stroke-width="2" stroke-linejoin="round"/>
        <!-- Лицо -->
        <circle cx="32" cy="38" r="16.5" fill="#E3B68D" stroke="#4A2E18" stroke-width="2"/>
        <!-- Аккуратная чёрная бородка -->
        <path d="M17 39 C18 54 46 54 47 39 C44 45 38 46 32 46 C26 46 20 45 17 39 Z" fill="#22222A"/>
        <path d="M25 43 Q32 41 39 43" fill="none" stroke="#22222A" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M29 46 Q32 48 35 46" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Глаза и брови -->
        <circle cx="25.5" cy="35.5" r="2.2" fill="#1C1917"/>
        <circle cx="38.5" cy="35.5" r="2.2" fill="#1C1917"/>
        <path d="M21 31.5 Q25 30 29 32" fill="none" stroke="#1C1917" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M35 32 Q39 30 43 31.5" fill="none" stroke="#1C1917" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Верх куфии и двойной обод-игаль -->
        <path d="M13 28 C13 13 51 13 51 28 Z" fill="#FFFFFF" stroke="#64748B" stroke-width="2"/>
        <rect x="12" y="21" width="40" height="4.5" rx="2.2" fill="#1E293B" stroke="#0F172A" stroke-width="1.5"/>
        <line x1="22" y1="21" x2="24" y2="25.5" stroke="#D97706" stroke-width="2"/>
        <line x1="40" y1="21" x2="42" y2="25.5" stroke="#D97706" stroke-width="2"/>
      </svg>
    `
  }
];

// Силуэт для верхней панели прогресса (когда нация ещё не размещена на карте)
window.renderNationSilhouette = function(nation) {
  // Для слишком светлого бежевого делаем силуэт чуть темнее, чтобы он хорошо читался на белой плашке
  const fill = nation.id === 2 ? '#DFC9AE' : nation.color;
  const stroke = nation.id === 2 ? '#B59B7B' : nation.darkColor;
  return `
    <svg viewBox="0 0 64 64" class="nation-silhouette-svg">
      <path d="M20 18 L25 11 L32 16 L39 11 L44 18 C49 23 51 30 51 37 C51 48 43 55 32 55 C21 55 13 48 13 37 C13 30 15 23 20 18 Z"
            fill="${fill}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>
    </svg>
  `;
};
