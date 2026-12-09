const formatReadableNumber: Function = (angka: any): string => {
    return new Intl.NumberFormat('id-ID', { maximumSignificantDigits: 12 }).format(angka)

    // let temp = '';
    // const format = angka.toString().split('').reverse().join('');
    // for (let i = 0; i < format.length; i++) {
    //     if (i % 3 === 0) {
    //         temp += format.substr(i, 3) + '.'
    //     }
    // }
    // return temp.split('', temp.length - 1).reverse().join('')
}

export default formatReadableNumber