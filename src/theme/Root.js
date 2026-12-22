import React from 'react';
import '@fontsource-variable/inter';
import '@fontsource-variable/fredoka';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource/zcool-kuaile/chinese-simplified-400.css';
import {SearchDialog} from '@site/src/components/DocSearch/DocSearchDialog';

export default function Root({children}) {
  return (
    <>
      {children}
      <SearchDialog />
    </>
  );
}
