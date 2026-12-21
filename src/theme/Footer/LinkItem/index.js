import React from 'react';
import OriginalFooterLinkItem from '@theme-original/Footer/LinkItem';
import {useLocation} from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {resolveRepositoryUrl} from '@site/src/utils/projectRepositories';

export default function FooterLinkItem({item}) {
  const {pathname} = useLocation();
  const {siteConfig} = useDocusaurusContext();
  if (item.label === 'GitHub') {
    return (
      <OriginalFooterLinkItem
        item={{
          ...item,
          href: resolveRepositoryUrl(siteConfig, pathname),
        }}
      />
    );
  }
  return <OriginalFooterLinkItem item={item} />;
}
