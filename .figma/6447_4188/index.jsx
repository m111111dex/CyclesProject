import React from 'react';
import { useNavigate } from 'react-router-dom';

import styles from './index.module.scss';
import { tgClose, tgHapticImpact } from '@/lib/telegram';

const asset = (path) => new URL(path, import.meta.url).toString();

const Component = () => {
  const navigate = useNavigate();
  const go = (path) => {
    tgHapticImpact();
    navigate(path);
  };

  return (
    <div className={styles.profile}>
      <div className={styles.autoWrapper}>
        <div className={styles.rectangle7} />
        <div className={styles.content}>
          <div className={styles.statusBarIos}>
            <img src={asset("../image/mnpcutbw-ijer0qf.svg")} className={styles.levels} />
            <img
              src={asset("../image/mnpcutbw-i5p87am.svg")}
              className={styles.dynamicIsland}
            />
            <p className={styles.time}>9:41</p>
          </div>
          <div className={styles.headerContents}>
            <button type="button" className={styles.aMaster2} onClick={() => tgClose()}>
              <div className={styles.icon}>
                <img
                  src={asset("../image/mnpcutbw-nkd7gdx.svg")}
                  className={styles.aMaster}
                />
              </div>
              <p className={styles.textButton}>Close</p>
            </button>
            <div className={styles.button}>
              <div className={styles.aMaster3}>
                <div className={styles.icon}>
                  <img
                    src={asset("../image/mnpcutbw-hqs0bf8.svg")}
                    className={styles.aMaster}
                  />
                </div>
                <div className={styles.icon}>
                  <img
                    src={asset("../image/mnpcutbw-0swgdkc.svg")}
                    className={styles.aMaster}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.frame1}>
        <div className={styles.ellipse7} />
        <div className={styles.autoWrapper3}>
          <div className={styles.autoWrapper2}>
            <img src={asset("../image/mnpcutbw-o14g6j1.svg")} className={styles.stars} />
            <p className={styles.a5630}>5630</p>
            <img src={asset("../image/mnpcutbw-ju8ai6p.svg")} className={styles.group10} />
          </div>
          <div className={styles.line9} />
        </div>
      </div>
      <div className={styles.image2}>
        <img src={asset("../image/mnpcutby-20htzz6.png")} className={styles.image} />
      </div>
      <p className={styles.m1Dexxdesign}>M1DEXX | DESIGN</p>
      <p className={styles.aHachySleep}>@hachy_sleep</p>
      <div className={styles.frame6}>
        <div className={styles.rectangle3} />
        <div className={styles.ellipse8} />
        <div className={styles.homeIndicator2}>
          <div className={styles.homeIndicator} />
        </div>
        <div className={styles.layout}>
          <button type="button" className={styles.navbarHome} onClick={() => go('/') }>
            <img src={asset("../image/mnpcutbw-we5ooaf.svg")} className={styles.house} />
            <p className={styles.home}>Главная</p>
          </button>
          <button type="button" className={styles.navbarGame} onClick={() => go('/news')}>
            <div className={styles.frame21}>
              <img src={asset("../image/mnpcutbw-uiokyxl.svg")} className={styles.rocket} />
            </div>
            <p className={styles.game}>Новости</p>
          </button>
          <button type="button" className={styles.navbarInventory} onClick={() => go('/history')}>
            <div className={styles.box}>
              <div className={styles.frame19} />
            </div>
            <p className={styles.game}>История</p>
          </button>
          <button type="button" className={styles.navbarProfile} onClick={() => go('/profile')}>
            <img src={asset("../image/mnpcutbw-xnzur19.svg")} className={styles.house} />
            <p className={styles.game}>Профиль</p>
          </button>
        </div>
      </div>
    </div>
  );
}

export default Component;
