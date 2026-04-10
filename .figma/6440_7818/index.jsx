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
    <div className={styles.main}>
      <div className={styles.autoWrapper}>
        <div className={styles.rectangle7} />
        <div className={styles.content}>
          <div className={styles.statusBarIos}>
            <img src={asset("../image/mnpcutc9-d6qut2z.svg")} className={styles.levels} />
            <img
              src={asset("../image/mnpcutc9-nl13mfc.svg")}
              className={styles.dynamicIsland}
            />
            <p className={styles.time}>9:41</p>
          </div>
          <div className={styles.headerContents}>
            <button type="button" className={styles.aMaster2} onClick={() => tgClose()}>
              <div className={styles.icon}>
                <img
                  src={asset("../image/mnpcutc9-2vzpii9.svg")}
                  className={styles.aMaster}
                />
              </div>
              <p className={styles.textButton}>Close</p>
            </button>
            <div className={styles.button}>
              <div className={styles.aMaster3}>
                <div className={styles.icon}>
                  <img
                    src={asset("../image/mnpcutca-bousxkl.svg")}
                    className={styles.aMaster}
                  />
                </div>
                <div className={styles.icon}>
                  <img
                    src={asset("../image/mnpcutca-pe935bm.svg")}
                    className={styles.aMaster}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.autoWrapper4}>
        <div className={styles.a2}>
          <img src={asset("../image/mnpcutcd-qnvzk1d.png")} className={styles.image} />
          <div className={styles.frame101}>
            <p className={styles.a}>Приветствуем,</p>
            <p className={styles.aUserName}>@UserName</p>
          </div>
        </div>
        <div className={styles.frame1}>
          <div className={styles.ellipse7} />
          <div className={styles.autoWrapper3}>
            <div className={styles.autoWrapper2}>
              <img src={asset("../image/mnpcutca-8b0dth9.svg")} className={styles.stars} />
              <p className={styles.a5630}>5630</p>
              <img src={asset("../image/mnpcutca-l0yo3ye.svg")} className={styles.group10} />
            </div>
            <div className={styles.line9} />
          </div>
        </div>
      </div>
      <div className={styles.image5}>
        <div className={styles.image4}>
          <div className={styles.image3}>
            <div className={styles.image2}>
              <p className={styles.a3}>Последняя</p>
            </div>
            <div className={styles.frame84}>
              <p className={styles.a4}>Тестовый текст</p>
              <p className={styles.a5}>Это тестовый текст для основного баннера</p>
            </div>
            <div className={styles.frame87}>
              <div className={styles.frame7}>
              <button type="button" className={styles.a6} onClick={() => go('/generation')}>Генерация</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.autoWrapper9}>
        <div className={styles.a12}>
          <div className={styles.autoWrapper5}>
            <p className={styles.a7}>История генераций</p>
            <button type="button" className={styles.a8} onClick={() => go('/history')}>История</button>
          </div>
          <div className={styles.autoWrapper7}>
            <div className={styles.frame}>
              <div className={styles.image6} />
              <p className={styles.a9}>
                Запрос: Человек сидит
                <br />
                за столом с сигарой...
              </p>
              <div className={styles.frame14}>
                <div className={styles.group20}>
                  <img
                    src={asset("../image/mnpcutcd-ez4gd54.png")}
                    className={styles.image7}
                  />
                  <div className={styles.autoWrapper6}>
                    <p className={styles.a10}>Для студии:</p>
                    <p className={styles.aStudioName}>@StudioName</p>
                  </div>
                </div>
                <div className={styles.frame9}>
                  <button type="button" className={styles.a11} onClick={() => go('/history/generation')}>Просмотреть</button>
                </div>
              </div>
            </div>
            <div className={styles.frame}>
              <div className={styles.image6} />
              <p className={styles.a9}>
                Запрос: Человек сидит
                <br />
                за столом с сигарой...
              </p>
              <div className={styles.frame14}>
                <div className={styles.group20}>
                  <img
                    src={asset("../image/mnpcutcd-ez4gd54.png")}
                    className={styles.image7}
                  />
                  <div className={styles.autoWrapper6}>
                    <p className={styles.a10}>Для студии:</p>
                    <p className={styles.aStudioName}>@StudioName</p>
                  </div>
                </div>
                <div className={styles.frame9}>
                  <button type="button" className={styles.a11} onClick={() => go('/history/generation')}>Просмотреть</button>
                </div>
              </div>
            </div>
          </div>
          <div className={styles.autoWrapper8}>
            <div className={styles.frame}>
              <div className={styles.image6} />
              <p className={styles.a9}>
                Запрос: Человек сидит
                <br />
                за столом с сигарой...
              </p>
              <div className={styles.frame14}>
                <div className={styles.group20}>
                  <img
                    src={asset("../image/mnpcutcd-ez4gd54.png")}
                    className={styles.image7}
                  />
                  <div className={styles.autoWrapper6}>
                    <p className={styles.a10}>Для студии:</p>
                    <p className={styles.aStudioName}>@StudioName</p>
                  </div>
                </div>
                <div className={styles.frame9}>
                  <button type="button" className={styles.a11} onClick={() => go('/history/generation')}>Просмотреть</button>
                </div>
              </div>
            </div>
            <div className={styles.frame}>
              <div className={styles.image6} />
              <p className={styles.a9}>
                Запрос: Человек сидит
                <br />
                за столом с сигарой...
              </p>
              <div className={styles.frame14}>
                <div className={styles.group20}>
                  <img
                    src={asset("../image/mnpcutcd-ez4gd54.png")}
                    className={styles.image7}
                  />
                  <div className={styles.autoWrapper6}>
                    <p className={styles.a10}>Для студии:</p>
                    <p className={styles.aStudioName}>@StudioName</p>
                  </div>
                </div>
                <div className={styles.frame9}>
                  <button type="button" className={styles.a11} onClick={() => go('/history/generation')}>Просмотреть</button>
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
              <img src={asset("../image/mnpcutca-uxmmfsr.svg")} className={styles.house} />
              <p className={styles.home}>Главная</p>
            </button>
            <button type="button" className={styles.navbarGame} onClick={() => go('/news')}>
              <div className={styles.frame21}>
                <img
                  src={asset("../image/mnpcutca-9s7f635.svg")}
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
              <img src={asset("../image/mnpcutca-h8s2wxa.svg")} className={styles.house} />
              <p className={styles.game}>Профиль</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Component;
