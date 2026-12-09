const formatRupiah: Function = (angka: any, prefix: string): string => {
  let temp = '';
  const format = angka.toString().split('').reverse().join('');
  for (let i = 0; i < format.length; i++) {
    if (i % 3 === 0) {
      temp += format.substr(i, 3) + '.'
    }
  }
  return prefix + temp.split('', temp.length - 1).reverse().join('')
}

export default formatRupiah


