export const getByteValues = () => {
  let bytes = [];
  getAllBytes(bytes);
  const bytesByValue = {};
  // create object listing each distinct byte's positional value
  const positions = [128, 64, 32, 16, 8, 4, 2, 1];
  bytes.forEach((byteArray) => {
    const positionalValue = byteArray.reduce((sum, bit, index) => {
      if (bit === true) {
        sum += positions[index];
      }
      return sum;
    }, 0);
    bytesByValue[positionalValue] = byteArray;
  });
  return bytesByValue;
};

const getAllBytes = (
  values = [],
  byte = [false, false, false, false, false, false, false, false],
  counter = 0,
) => {
  if (!values.length) {
    values.push(byte);
  }
  for (let i = counter; i < byte.length; i++) {
    byte[i] = true;
    values.push([...byte]);
    counter++;
    getAllBytes(values, byte, counter);
    byte[i] = false;
  }
};
