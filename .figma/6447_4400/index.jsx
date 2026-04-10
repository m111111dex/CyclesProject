import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import styles from './index.module.scss';
import { tgClose, tgHapticImpact, tgSetMainButton } from '@/lib/telegram';
import { apiFetch } from '@/lib/api';
import { useSessionStore } from '@/stores/session';

const asset = (path) => new URL(path, import.meta.url).toString();

const Component = () => {
  const navigate = useNavigate();
  const go = (path) => {
    tgHapticImpact();
    navigate(path);
  };

  const [prompt, setPrompt] = useState('');

  useEffect(() => {
    const handler = async () => {
      if (!prompt.trim()) return;
      tgSetMainButton({ visible: true, showProgress: true, enabled: false });
      try {
        const res = await apiFetch('/api/generations', {
          method: 'POST',
          body: JSON.stringify({ prompt, params: {} }),
        });
        const nextCredits = Number(res?.credits || 0);
        const session = useSessionStore.getState();
        if (session.token && session.user) session.setSession({ token: session.token, user: session.user, credits: nextCredits });
        const jobId = res?.job?.id;
        if (jobId) navigate(`/history/generation?job=${encodeURIComponent(jobId)}`);
      } finally {
        tgSetMainButton({ visible: true, showProgress: false, enabled: Boolean(prompt.trim()) });
      }
    };

    tgSetMainButton({
      visible: true,
      text: 'Сгенерировать',
      enabled: Boolean(prompt.trim()),
      onClick: handler,
      showProgress: false,
    });

    return () => tgSetMainButton({ visible: false });
  }, [navigate, prompt]);

  return (
    <div className={styles.generation}>
      <div className={styles.autoWrapper}>
        <div className={styles.rectangle7} />
        <div className={styles.content}>
          <div className={styles.statusBarIos}>
            <img src={asset("../image/mnpcuqnq-spwv00i.svg")} className={styles.levels} />
            <img
              src={asset("../image/mnpcuqnq-larog2s.svg")}
              className={styles.dynamicIsland}
            />
            <p className={styles.time}>9:41</p>
          </div>
          <div className={styles.headerContents}>
            <button type="button" className={styles.aMaster2} onClick={() => tgClose()}>
              <div className={styles.icon}>
                <img
                  src={asset("../image/mnpcuqnq-qf2ig7m.svg")}
                  className={styles.aMaster}
                />
              </div>
              <p className={styles.textButton}>Close</p>
            </button>
            <div className={styles.button}>
              <div className={styles.aMaster3}>
                <div className={styles.icon}>
                  <img
                    src={asset("../image/mnpcuqnq-ofzlpas.svg")}
                    className={styles.aMaster}
                  />
                </div>
                <div className={styles.icon}>
                  <img
                    src={asset("../image/mnpcuqnq-t3qul60.svg")}
                    className={styles.aMaster}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.frame83}>
        <div className={styles.frame8}>
          <div className={styles.ellipse9} />
          <div className={styles.ellipse10} />
          <div className={styles.rectangle6}>
            <textarea
              className={styles.a}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Детальное описание того, что вы хотите видеть на аватарке"
            />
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
            <img src={asset("../image/mnpcuqnq-u81b1c7.svg")} className={styles.house} />
            <p className={styles.home}>Главная</p>
          </button>
          <button type="button" className={styles.navbarGame} onClick={() => go('/news')}>
            <div className={styles.frame21}>
              <img src={asset("../image/mnpcuqnq-0j429yg.svg")} className={styles.rocket} />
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
            <img src={asset("../image/mnpcuqnq-6lpjsfw.svg")} className={styles.house} />
            <p className={styles.game}>Профиль</p>
          </button>
        </div>
      </div>
    </div>
  );
}

export default Component;
