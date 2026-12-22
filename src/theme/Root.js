import React from 'react';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import {SearchDialog} from '@site/src/components/DocSearch/DocSearchDialog';

export default function Root({children}) {
  return (
    <>
      {children}
      <SearchDialog />
    </>
  );
}
