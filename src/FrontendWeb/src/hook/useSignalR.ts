import { useEffect, useState } from 'react';
import * as signalR from '@microsoft/signalr';

// กำหนด Interface สำหรับข้อมูลที่จะรับมา
interface ProgressData {
  botId: number;
  progress: string;
  isRunning: boolean;
  isSuccess: boolean;
  currentTime: Date
}

export const useSignalR = (hubUrl: string) => {
  const [progressData, setProgressData] = useState<ProgressData | null>(null);
  const [connection, setConnection] = useState<signalR.HubConnection | null>(null);

  useEffect(() => {
    // สร้างการเชื่อมต่อ
    const newConnection = new signalR.HubConnectionBuilder()
      .withUrl(hubUrl)
      .withAutomaticReconnect()
      .build();

    setConnection(newConnection);
  }, [hubUrl]);

  useEffect(() => {
    if (connection) {
      connection.start()
        .then(() => {
          
          // รอรับ Event จาก C# (ต้องชื่อตรงกับใน HubContext.SendAsync)
          connection.on('ReceiveProgress', (botId: number, progress: string , isRunning: boolean , isSuccess: boolean , currentTime: Date) => {
            setProgressData({ botId, progress , isRunning,isSuccess,currentTime });
            if (!isSuccess) {
                setTimeout(() => {
                    // setProgressData(null); // เลือกเอาว่าจะล้างทิ้งเลย หรือเก็บค้างไว้ดู
                }, 5000);
            }
          });
        })
        .catch(e => console.error('Connection failed: ', e));
    }

    // Cleanup เมื่อ Component ถูกปิด
    return () => {
      if (connection) {
        connection.stop();
      }
    };
  }, [connection]);

  return { progressData };
};