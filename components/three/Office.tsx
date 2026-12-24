'use client';

import Chair from './office/Chair';
import Desk from './office/Desk';
import Laptop from './office/Laptop';
import Props from './office/Props';
import Room from './office/Room';

export default function Office() {
  return (
    <group>
      <Room />
      <Chair />
      <Desk />
      <Laptop position={[0.07, 0.76, 0.5]} rotation={[0, 0.04, 0]} />
      <Props />
    </group>
  );
}
