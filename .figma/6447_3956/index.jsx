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
    <div className={styles.welcomeTo}>
      <div className={styles.rectangle7} />
      <img
        src={asset("../image/mnpcuqo2-ctopfay.png")}
        className={styles.rectangle34626372}
      />
      <div className={styles.rectangle34626375} />
      <p className={styles.a}>
        Добро
        <br />
        пожаловать.
      </p>
      <p className={styles.a2}>
        Тестовый текст для подзаголовка
        <br />в приветственном сообщении
      </p>
      <div className={styles.rectangle34626373} />
      <div className={styles.content}>
        <div className={styles.statusBarIos}>
          <img src={asset("../image/mnpcuqo0-ul6j34i.svg")} className={styles.levels} />
          <img
            src={asset("../image/mnpcuqo0-i8uplov.svg")}
            className={styles.dynamicIsland}
          />
          <p className={styles.time}>9:41</p>
        </div>
        <div className={styles.headerContents}>
          <button type="button" className={styles.aMaster2} onClick={() => tgClose()}>
            <div className={styles.icon}>
              <img src={asset("../image/mnpcuqo0-yjhq65b.svg")} className={styles.aMaster} />
            </div>
            <p className={styles.textButton}>Close</p>
          </button>
          <div className={styles.button}>
            <div className={styles.aMaster3}>
              <div className={styles.icon}>
                <img
                  src={asset("../image/mnpcuqo0-6s0j7n4.svg")}
                  className={styles.aMaster}
                />
              </div>
              <div className={styles.icon}>
                <img
                  src={asset("../image/mnpcuqo0-gq03v8t.svg")}
                  className={styles.aMaster}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.ellipse1049} />
      <div className={styles.ellipse1050} />
      <div className={styles.ellipse1051} />
      <button type="button" className={styles.rectangle34626374} onClick={() => go('/') }>
        <p className={styles.a3}>Продолжить</p>
      </button>
    </div>
  );
}

export default Component;
