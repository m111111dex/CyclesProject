import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import styles from './index.module.scss';
import { tgClose, tgHapticImpact } from '@/lib/telegram';
import { apiBaseUrl, apiFetch } from '@/lib/api';

const asset = (path) => new URL(path, import.meta.url).toString();

const Component = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const go = (path) => {
    tgHapticImpact();
    navigate(path);
  };

  const jobId = useMemo(() => searchParams.get('job') || '', [searchParams]);
  const [job, setJob] = useState(null);

  useEffect(() => {
    if (!jobId) return;
    let cancelled = false;
    let timer = undefined;

    const load = async () => {
      try {
        const data = await apiFetch(`/api/generations/${encodeURIComponent(jobId)}`);
        if (cancelled) return;
        setJob(data);
        const status = String(data?.status || '');
        if (status === 'queued' || status === 'running') {
          timer = window.setTimeout(load, 2000);
        }
      } catch {
        if (cancelled) return;
        timer = window.setTimeout(load, 3000);
      }
    };

    void load();
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [jobId]);

  return (
    <div className={styles.historyGeneration}>
      <div className={styles.autoWrapper}>
        <div className={styles.rectangle7} />
        <div className={styles.content}>
          <div className={styles.statusBarIos}>
            <img src={asset("../image/mnpcus65-5vi93ji.svg")} className={styles.levels} />
            <img
              src={asset("../image/mnpcus65-971gzt8.svg")}
              className={styles.dynamicIsland}
            />
            <p className={styles.time}>9:41</p>
          </div>
          <div className={styles.headerContents}>
            <button type="button" className={styles.aMaster2} onClick={() => tgClose()}>
              <div className={styles.icon}>
                <img
                  src={asset("../image/mnpcus65-48j153f.svg")}
                  className={styles.aMaster}
                />
              </div>
              <p className={styles.textButton}>Close</p>
            </button>
            <div className={styles.button}>
              <div className={styles.aMaster3}>
                <div className={styles.icon}>
                  <img
                    src={asset("../image/mnpcus65-57z3y2f.svg")}
                    className={styles.aMaster}
                  />
                </div>
                <div className={styles.icon}>
                  <img
                    src={asset("../image/mnpcus65-uao70az.svg")}
                    className={styles.aMaster}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.frame}>
        <div className={styles.image2}>
          <img
            className={styles.image}
            src={
              job?.result_files?.[0]
                ? `${apiBaseUrl}/media/${job.result_files[0]}`
                : asset("../image/mnpcus6c-i7rw5xw.png")
            }
          />
        </div>
        <p className={styles.aService}>{job?.prompt ? `Запрос: ${job.prompt}` : 'Запрос: …'}</p>
        <p className={styles.a}>Дата генерации:</p>
        <p className={styles.a0520261540}>
          {job?.created_at ? new Date(job.created_at).toLocaleString('ru-RU') : '—'}
        </p>
      </div>
      <div className={styles.frame69}>
        <div className={styles.frame25}>
          <div className={styles.rectangle16}>
            <img src={asset("../image/mnpcus65-q72dexk.svg")} className={styles.gift1} />
            <img src={asset("../image/mnpcus65-xw9kr0r.svg")} className={styles.vector1} />
          </div>
          <div className={styles.autoWrapper2}>
            <div className={styles.ellipse14} />
            <div className={styles.ellipse15} />
          </div>
        </div>
        <p className={styles.claimGiftCode}>Claim Gift Code</p>
        <img src={asset("../image/mnpcus65-yvo8nsx.svg")} className={styles.arrowRight13} />
      </div>
      <div className={styles.frame69}>
        <div className={styles.frame25}>
          <div className={styles.rectangle16}>
            <img src={asset("../image/mnpcus65-q72dexk.svg")} className={styles.gift1} />
            <img src={asset("../image/mnpcus65-yp16faw.svg")} className={styles.vector1} />
          </div>
          <div className={styles.autoWrapper2}>
            <div className={styles.ellipse14} />
            <div className={styles.ellipse15} />
          </div>
        </div>
        <p className={styles.claimGiftCode}>Claim Gift Code</p>
        <img src={asset("../image/mnpcus65-yvo8nsx.svg")} className={styles.arrowRight13} />
      </div>
      <div className={styles.frame69}>
        <div className={styles.frame25}>
          <div className={styles.rectangle16}>
            <img src={asset("../image/mnpcus65-q72dexk.svg")} className={styles.gift1} />
            <img src={asset("../image/mnpcus65-low42iy.svg")} className={styles.vector1} />
          </div>
          <div className={styles.autoWrapper2}>
            <div className={styles.ellipse14} />
            <div className={styles.ellipse15} />
          </div>
        </div>
        <p className={styles.claimGiftCode}>Claim Gift Code</p>
        <img src={asset("../image/mnpcus65-yvo8nsx.svg")} className={styles.arrowRight13} />
      </div>
      <div className={styles.frame69}>
        <div className={styles.frame25}>
          <div className={styles.rectangle16}>
            <img src={asset("../image/mnpcus65-q72dexk.svg")} className={styles.gift1} />
            <img src={asset("../image/mnpcus65-6evr7mk.svg")} className={styles.vector1} />
          </div>
          <div className={styles.autoWrapper2}>
            <div className={styles.ellipse14} />
            <div className={styles.ellipse15} />
          </div>
        </div>
        <p className={styles.claimGiftCode}>Claim Gift Code</p>
        <img src={asset("../image/mnpcus65-yvo8nsx.svg")} className={styles.arrowRight13} />
      </div>
      <div className={styles.frame6}>
        <div className={styles.rectangle3} />
        <div className={styles.ellipse8} />
        <div className={styles.homeIndicator2}>
          <div className={styles.homeIndicator} />
        </div>
        <div className={styles.layout}>
          <button type="button" className={styles.navbarHome} onClick={() => go('/') }>
            <img src={asset("../image/mnpcus66-f9extxl.svg")} className={styles.house} />
            <p className={styles.home}>Главная</p>
          </button>
          <button type="button" className={styles.navbarGame} onClick={() => go('/news')}>
            <div className={styles.frame21}>
              <img src={asset("../image/mnpcus66-lk27e90.svg")} className={styles.rocket} />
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
            <img src={asset("../image/mnpcus66-c3pd1lo.svg")} className={styles.house} />
            <p className={styles.game}>Профиль</p>
          </button>
        </div>
      </div>
    </div>
  );
}

export default Component;
