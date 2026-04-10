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
    <div className={styles.history}>
      <div className={styles.autoWrapper}>
        <div className={styles.rectangle7} />
        <div className={styles.content}>
          <div className={styles.statusBarIos}>
            <img src={asset("../image/mnpcus6y-cuga244.svg")} className={styles.levels} />
            <img
              src={asset("../image/mnpcus6y-fngp73z.svg")}
              className={styles.dynamicIsland}
            />
            <p className={styles.time}>9:41</p>
          </div>
          <div className={styles.headerContents}>
            <button type="button" className={styles.aMaster2} onClick={() => tgClose()}>
              <div className={styles.icon}>
                <img
                  src={asset("../image/mnpcus6y-cmw444d.svg")}
                  className={styles.aMaster}
                />
              </div>
              <p className={styles.textButton}>Close</p>
            </button>
            <div className={styles.button}>
              <div className={styles.aMaster3}>
                <div className={styles.icon}>
                  <img
                    src={asset("../image/mnpcus6y-541qbbr.svg")}
                    className={styles.aMaster}
                  />
                </div>
                <div className={styles.icon}>
                  <img
                    src={asset("../image/mnpcus6y-pfqfbjm.svg")}
                    className={styles.aMaster}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.frame8}>
        <div className={styles.ellipse9} />
        <div className={styles.ellipse10} />
        <div className={styles.rectangle6}>
          <p className={styles.a}>Поиск по ключевым словам</p>
          <img
            src={asset("../image/mnpcus6y-9zztmv6.svg")}
            className={styles.searchNormal11}
          />
        </div>
      </div>
      <div className={styles.autoWrapper6}>
        <div className={styles.a6}>
          <p className={styles.a2}>История генераций</p>
          <div className={styles.autoWrapper3}>
            <div className={styles.frame}>
              <div className={styles.image} />
              <p className={styles.a3}>
                Запрос: Человек сидит
                <br />
                за столом с сигарой...
              </p>
              <div className={styles.frame14}>
                <div className={styles.group20}>
                  <img
                    src={asset("../image/mnpcus72-20bkctd.png")}
                    className={styles.image2}
                  />
                  <div className={styles.autoWrapper2}>
                    <p className={styles.a4}>Для студии:</p>
                    <p className={styles.aStudioName}>@StudioName</p>
                  </div>
                </div>
                <div className={styles.frame9}>
                  <button type="button" className={styles.a5} onClick={() => go('/history/generation')}>Просмотреть</button>
                </div>
              </div>
            </div>
            <div className={styles.frame}>
              <div className={styles.image} />
              <p className={styles.a3}>
                Запрос: Человек сидит
                <br />
                за столом с сигарой...
              </p>
              <div className={styles.frame14}>
                <div className={styles.group20}>
                  <img
                    src={asset("../image/mnpcus72-20bkctd.png")}
                    className={styles.image2}
                  />
                  <div className={styles.autoWrapper2}>
                    <p className={styles.a4}>Для студии:</p>
                    <p className={styles.aStudioName}>@StudioName</p>
                  </div>
                </div>
                <div className={styles.frame9}>
                  <button type="button" className={styles.a5} onClick={() => go('/history/generation')}>Просмотреть</button>
                </div>
              </div>
            </div>
          </div>
          <div className={styles.autoWrapper4}>
            <div className={styles.frame}>
              <div className={styles.image} />
              <p className={styles.a3}>
                Запрос: Человек сидит
                <br />
                за столом с сигарой...
              </p>
              <div className={styles.frame14}>
                <div className={styles.group20}>
                  <img
                    src={asset("../image/mnpcus72-20bkctd.png")}
                    className={styles.image2}
                  />
                  <div className={styles.autoWrapper2}>
                    <p className={styles.a4}>Для студии:</p>
                    <p className={styles.aStudioName}>@StudioName</p>
                  </div>
                </div>
                <div className={styles.frame9}>
                  <button type="button" className={styles.a5} onClick={() => go('/history/generation')}>Просмотреть</button>
                </div>
              </div>
            </div>
            <div className={styles.frame}>
              <div className={styles.image} />
              <p className={styles.a3}>
                Запрос: Человек сидит
                <br />
                за столом с сигарой...
              </p>
              <div className={styles.frame14}>
                <div className={styles.group20}>
                  <img
                    src={asset("../image/mnpcus72-20bkctd.png")}
                    className={styles.image2}
                  />
                  <div className={styles.autoWrapper2}>
                    <p className={styles.a4}>Для студии:</p>
                    <p className={styles.aStudioName}>@StudioName</p>
                  </div>
                </div>
                <div className={styles.frame9}>
                  <button type="button" className={styles.a5} onClick={() => go('/history/generation')}>Просмотреть</button>
                </div>
              </div>
            </div>
          </div>
          <div className={styles.autoWrapper5}>
            <div className={styles.frame}>
              <div className={styles.image} />
              <p className={styles.a3}>
                Запрос: Человек сидит
                <br />
                за столом с сигарой...
              </p>
              <div className={styles.frame14}>
                <div className={styles.group20}>
                  <img
                    src={asset("../image/mnpcus72-20bkctd.png")}
                    className={styles.image2}
                  />
                  <div className={styles.autoWrapper2}>
                    <p className={styles.a4}>Для студии:</p>
                    <p className={styles.aStudioName}>@StudioName</p>
                  </div>
                </div>
                <div className={styles.frame9}>
                  <button type="button" className={styles.a5} onClick={() => go('/history/generation')}>Просмотреть</button>
                </div>
              </div>
            </div>
            <div className={styles.frame}>
              <div className={styles.image} />
              <p className={styles.a3}>
                Запрос: Человек сидит
                <br />
                за столом с сигарой...
              </p>
              <div className={styles.frame14}>
                <div className={styles.group20}>
                  <img
                    src={asset("../image/mnpcus72-20bkctd.png")}
                    className={styles.image2}
                  />
                  <div className={styles.autoWrapper2}>
                    <p className={styles.a4}>Для студии:</p>
                    <p className={styles.aStudioName}>@StudioName</p>
                  </div>
                </div>
                <div className={styles.frame9}>
                  <button type="button" className={styles.a5} onClick={() => go('/history/generation')}>Просмотреть</button>
                </div>
              </div>
            </div>
          </div>
          <div className={styles.autoWrapper4}>
            <div className={styles.frame}>
              <div className={styles.image} />
              <p className={styles.a3}>
                Запрос: Человек сидит
                <br />
                за столом с сигарой...
              </p>
              <div className={styles.frame14}>
                <div className={styles.group20}>
                  <img
                    src={asset("../image/mnpcus72-20bkctd.png")}
                    className={styles.image2}
                  />
                  <div className={styles.autoWrapper2}>
                    <p className={styles.a4}>Для студии:</p>
                    <p className={styles.aStudioName}>@StudioName</p>
                  </div>
                </div>
                <div className={styles.frame9}>
                  <p className={styles.a5}>Просмотреть</p>
                </div>
              </div>
            </div>
            <div className={styles.frame}>
              <div className={styles.image} />
              <p className={styles.a3}>
                Запрос: Человек сидит
                <br />
                за столом с сигарой...
              </p>
              <div className={styles.frame14}>
                <div className={styles.group20}>
                  <img
                    src={asset("../image/mnpcus72-20bkctd.png")}
                    className={styles.image2}
                  />
                  <div className={styles.autoWrapper2}>
                    <p className={styles.a4}>Для студии:</p>
                    <p className={styles.aStudioName}>@StudioName</p>
                  </div>
                </div>
                <div className={styles.frame9}>
                  <p className={styles.a5}>Просмотреть</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.frame6}>
          <div className={styles.rectangle3} />
          <div className={styles.ellipse8} />
          <div className={styles.homeIndicator2}>
            <div className={styles.homeIndicator} />
          </div>
          <div className={styles.layout}>
            <button type="button" className={styles.navbarHome} onClick={() => go('/') }>
              <img src={asset("../image/mnpcus6y-4k0hr71.svg")} className={styles.house} />
              <p className={styles.home}>Главная</p>
            </button>
            <button type="button" className={styles.navbarGame} onClick={() => go('/news')}>
              <div className={styles.frame21}>
                <img
                  src={asset("../image/mnpcus6y-zdgol8u.svg")}
                  className={styles.rocket}
                />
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
              <img src={asset("../image/mnpcus6y-g6ffez9.svg")} className={styles.house} />
              <p className={styles.game}>Профиль</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Component;
