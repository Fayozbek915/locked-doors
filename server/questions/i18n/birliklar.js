/** O'lchov birliklari: hamma fan uchun umumiy. */
const units = {
  sm: ['см', 'cm'], m: ['м', 'm'], km: ['км', 'km'], 'sm²': ['см²', 'cm²'], kg: ['кг', 'kg'], g: ['г', 'g'], l: ['л', 'L'],
  'km/soat': ['км/ч', 'km/h'], 'm/s': ['м/с', 'm/s'], 'm/s²': ['м/с²', 'm/s²'], N: ['Н', 'N'], J: ['Дж', 'J'], kJ: ['кДж', 'kJ'], W: ['Вт', 'W'],
  A: ['А', 'A'], Pa: ['Па', 'Pa'], 'Ω': ['Ом', 'Ω'], 'μC': ['мкКл', 'μC'], atm: ['атм', 'atm'], nm: ['нм', 'nm'],
  mol: ['моль', 'mol'], 'g/mol': ['г/моль', 'g/mol'], 'mol/l': ['моль/л', 'mol/L'], soat: ['ч', 'h'], "so'm": ['сум', 'soums'], 'kishi/km²': ['чел./км²', 'people/km²'],
};
export default Object.entries(units).map(([uz, [ru, en]]) => [`{0#} ${uz}`, `{0} ${ru}`, `{0} ${en}`]);
