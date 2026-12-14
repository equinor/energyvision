//Keep these colors in sync with correspondent tailwind config colors
export type Color = {
  title: string;
  key: string;
  dark?: boolean;
  value: string;
  onlyTextColor?: boolean;
};

export const getDefaultColorByTitle = (title: string) => {
  const color = defaultColors.find((color) => color.title === title);
  if (!color) {
    console.log(`Color with title "${title}" not found in default colors.`);
  }
  return color;
};
export const getDefaultColorByValue = (value: string) => {
  const color = defaultColors.find((color) => color.value === value);
  if (!color) {
    console.log(`Color with value "${value}" not found in default colors.`);
  }
  return color;
};
export const getDefaultColorByKey = (key: string) => {
  const color = defaultColors.find((color) => color.key === key);
  if (!color) {
    console.log(`Color with key "${key}" not found in default colors.`);
  }
  return color;
};

export const defaultColors: Color[] = [
  //0
  {
    title: 'White',
    value: 'hsl(0, 0%, 100%)',
    key: 'white-100',
    dark: false,
  },
  //1
  {
    title: 'Moss Green Light',
    value: 'hsl(184, 30%, 96%)',
    key: 'moss-green-50',
    dark: false,
  },
  //2
  {
    title: 'Spruce Wood',
    value: 'hsl(25, 100%, 94%)',
    key: 'spruce-wood-90',
    dark: false,
  },
  //3
  {
    title: 'Mist Blue',
    value: 'hsl(199, 58%, 90%)',
    key: 'mist-blue-100',
    dark: false,
  },
  //4
  { title: 'Mid Yellow', value: '#fff5b8', key: 'yellow-50', dark: false },
  //5
  { title: 'Mid Orange', value: '#f8d1af', key: 'orange-50', dark: false },
  //6
  { title: 'Mid Blue', value: '#49709c', key: 'blue-50', dark: true },
  //7
  { title: 'Mid Green', value: '#c3e4ce', key: 'green-50', dark: false },
  //8
  {
    title: 'Energy Red',
    value: 'hsl(348, 100%, 54%)',
    key: 'energy-red-50',
    dark: false,
    onlyTextColor: true,
  },
  //9
  {
    title: 'Black',
    value: 'rgba(61, 61, 61, 1)',
    key: 'slate-80',
    dark: false,
    onlyTextColor: true,
  },
  //10
  { title: 'Sand', value: '#FFE7D6', key: 'sand-and-summer-50', dark: false },
  //11
  {
    title: 'Light green',
    value: '#E6FAEC',
    key: 'norwegian-woods-40',
    dark: false,
  },
  //12
  {
    title: 'Moss Green 60',
    value: 'hsl(184, 31%, 89%)',
    key: 'moss-green-60',
    dark: false,
  },
  //13
  {
    title: 'Grey 20',
    value: 'hsl(0, 0%, 92%)',
    key: 'grey-20',
    dark: false,
  },
  //14
  {
    title: 'Grey 10',
    value: 'hsl(0, 0%, 97%)',
    key: 'grey-10',
    dark: false,
  },
  //15
  {
    title: 'North Sea 50',
    value: '#A8C3DB',
    key: 'north-sea-50',
    dark: false,
  },
  //16
  {
    title: 'North Sea 30',
    value: '#D6EBF6',
    key: 'north-sea-30',
    dark: false,
  },
  //17
  {
    title: 'Autumn storm 40',
    value: '#C2D4D6',
    key: 'autumn-storm-40',
    dark: false,
  },
  // 18
  {
    title: 'Autumn storm 20',
    value: '#E3EDEA',
    key: 'autumn-storm-20',
    dark: false,
  },
  //19
  {
    title: 'Light Spruce wood',
    value: '#FEF8F4',
    key: 'spruce-wood-20',
    dark: false,
  },
  //20
  { title: 'Light yellow', value: '#FEFBDF', key: 'yellow-20', dark: false },
  //21
  { title: 'Light blue', value: '#F2F9FC', key: 'blue-20', dark: false },
  //22
  { title: 'Light gray', value: '#F8F8F8', key: 'gray-20', dark: false },
];

export const defaultBackgroundColors: Color[] = [
  //0
  defaultColors[0],
  //1
  defaultColors[1],
  //2
  defaultColors[2],
  //3
  defaultColors[3],
  //4
  defaultColors[4],
  //5
  defaultColors[5],
  //6
  defaultColors[6],
  //7
  defaultColors[7],
  //22 - Light gray
  defaultColors[22],
];
