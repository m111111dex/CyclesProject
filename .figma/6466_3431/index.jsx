import React from 'react';
import { useNavigate } from 'react-router-dom';

import styles from './index.module.scss';
import { tgClose, tgHapticImpact, tgOpenTelegramLink } from '@/lib/telegram';

const asset = (path) => new URL(path, import.meta.url).toString();

const Component = () => {
  const navigate = useNavigate();
  const go = (path) => {
    tgHapticImpact();
    navigate(path);
  };

  const channelUrl = import.meta.env.VITE_TELEGRAM_NEWS_CHANNEL || 'https://t.me/';

  return (
    <div className={styles.news}>
      <div className={styles.autoWrapper}>
        <div className={styles.rectangle7} />
        <div className={styles.content}>
          <div className={styles.statusBarIos}>
            <img src={asset("../image/mnpcutkv-wp663eh.svg")} className={styles.levels} />
            <img
              src={asset("../image/mnpcutkv-u6hrxvs.svg")}
              className={styles.dynamicIsland}
            />
            <p className={styles.time}>9:41</p>
          </div>
          <div className={styles.headerContents}>
            <button type="button" className={styles.aMaster2} onClick={() => tgClose()}>
              <div className={styles.icon}>
                <img
                  src={asset("../image/mnpcutkv-usyavbo.svg")}
                  className={styles.aMaster}
                />
              </div>
              <p className={styles.textButton}>Close</p>
            </button>
            <div className={styles.button}>
              <div className={styles.aMaster3}>
                <div className={styles.icon}>
                  <img
                    src={asset("../image/mnpcutkv-kugejfl.svg")}
                    className={styles.aMaster}
                  />
                </div>
                <div className={styles.icon}>
                  <img
                    src={asset("../image/mnpcutkv-5xgi0yd.svg")}
                    className={styles.aMaster}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.image3}>
        <div className={styles.image2}>
          <div className={styles.image}>
            <div className={styles.frame84}>
              <p className={styles.a}>Оставайтесь всегда в курсе новостей!</p>
              <p className={styles.a2}>
                Подпишитесь на наш телеграм канал с новостями.
              </p>
            </div>
            <div className={styles.frame87}>
              <div className={styles.frame7}>
                <button type="button" className={styles.a3} onClick={() => tgOpenTelegramLink(channelUrl)}>
                  Подписаться
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className={styles.a4}>Последние новости</p>
      <div className={styles.frame15}>
        <div className={styles.frame17}>
          <img src={asset("../image/mnpcutky-ciq2pwy.png")} className={styles.image4} />
          <div className={styles.frame16}>
            <p className={styles.a5}>
              Обновление процесса
              <br />
              генерации
            </p>
            <p className={styles.a6}>
              Мы полностью изменили подход
              <br />к генерации ваших работ!
            </p>
          </div>
        </div>
        <div className={styles.frame19}>
          <div className={styles.frame18}>
            <img src={asset("../image/mnpcutky-2rq3pij.png")} className={styles.image5} />
            <p className={styles.a7}>Администратор</p>
          </div>
          <div className={styles.frame10}>
            <p className={styles.a8}>Прочитать</p>
          </div>
        </div>
      </div>
      <div className={styles.frame152}>
        <div className={styles.frame17}>
          <img src={asset("../image/mnpcutky-ciq2pwy.png")} className={styles.image4} />
          <div className={styles.frame16}>
            <p className={styles.a5}>
              Обновление процесса
              <br />
              генерации
            </p>
            <p className={styles.a6}>
              Мы полностью изменили подход
              <br />к генерации ваших работ!
            </p>
          </div>
        </div>
        <div className={styles.frame19}>
          <div className={styles.frame18}>
            <img src={asset("../image/mnpcutky-2rq3pij.png")} className={styles.image5} />
            <p className={styles.a7}>Администратор</p>
          </div>
          <div className={styles.frame10}>
            <p className={styles.a8}>Прочитать</p>
          </div>
        </div>
      </div>
      <div className={styles.autoWrapper2}>
        <div className={styles.frame153}>
          <div className={styles.frame17}>
            <img src={asset("../image/mnpcutky-ciq2pwy.png")} className={styles.image4} />
            <div className={styles.frame16}>
              <p className={styles.a5}>
                Обновление процесса
                <br />
                генерации
              </p>
              <p className={styles.a6}>
                Мы полностью изменили подход
                <br />к генерации ваших работ!
              </p>
            </div>
          </div>
          <div className={styles.frame19}>
            <div className={styles.frame18}>
              <img src={asset("../image/mnpcutky-2rq3pij.png")} className={styles.image5} />
              <p className={styles.a7}>Администратор</p>
            </div>
            <div className={styles.frame10}>
              <p className={styles.a8}>Прочитать</p>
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
              <img src={asset("../image/mnpcutkv-g29fbqv.svg")} className={styles.house} />
              <p className={styles.home}>Главная</p>
            </button>
            <button type="button" className={styles.navbarGame} onClick={() => go('/news')}>
              <div className={styles.frame21}>
                <img
                  src={asset("../image/mnpcutkv-xjuw5y4.svg")}
                  className={styles.rocket}
                />
              </div>
              <p className={styles.game}>Новости</p>
            </button>
            <button type="button" className={styles.navbarInventory} onClick={() => go('/history')}>
              <div className={styles.box}>
                <div className={styles.frame192} />
              </div>
              <p className={styles.game}>История</p>
            </button>
            <button type="button" className={styles.navbarProfile} onClick={() => go('/profile')}>
              <img src={asset("../image/mnpcutkv-hz9iqo4.svg")} className={styles.house} />
              <p className={styles.game}>Профиль</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Component;
