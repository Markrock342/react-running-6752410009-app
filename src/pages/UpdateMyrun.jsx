import React, { useEffect, useState } from "react";
import { FaRunning } from "react-icons/fa";
import Footer from "./footer";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { supabase } from "../lib/supabaseClient";

export default function UpdateMyRun() {
  const [run_date, setRun_date] = useState("");
  const [run_place, setRun_place] = useState("");
  const [run_distance, setRun_distance] = useState("");
  const [runFile, setRunFile] = useState(null);
  const [runPreview, setRunPreview] = useState("");
  const [existingImageUrl, setExistingImageUrl] = useState("");

  const location = useLocation();
  const runId = location.state?.runId;
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRun = async () => {
      if (!runId) {
        console.error("Error: Run ID is undefined in useEffect.");
        warningAlert("ไม่พบ ID ของข้อมูลที่ต้องการแก้ไข");
        navigate("/showAllMyRun");
        return;
      }

      const { data, error } = await supabase
        .from("myrun_tb")
        .select("*")
        .eq("id", runId)
        .single();

      if (error) {
        Swal.fire({
          icon: "warning",
          title: "เกิดข้อผิดพลาดในการดึงข้อมูลการวิ่ง",
          confirmButtonText: "ตกลง",
        });
        console.log("Fetch error :", error);
        navigate("/showAllMyRun");
      } else {
        setRun_date(data.run_date);
        setRun_place(data.run_place);
        setRun_distance(data.run_distance);
        setExistingImageUrl(data.run_image_url);
        setRunPreview(data.run_image_url);
      }
    };
    fetchRun();
  }, [runId, navigate]);

  const handleSelectImageAndPreview = (e) => {
    const file = e.target.files[0];
    if (file) {
      setRunFile(file);
      setRunPreview(URL.createObjectURL(file));
    } else {
      setRunFile(null);
      setRunPreview(existingImageUrl);
    }
  };

  const warningAlert = (msg) => {
    Swal.fire({
      icon: "warning",
      title: msg,
      confirmButtonText: "ตกลง",
    });
  };

  const successAlert = (msg) => {
    Swal.fire({
      icon: "success",
      title: msg,
      showConfirmButton: false,
      timer: 1500,
    }).then(() => {
      navigate("/showAllMyRun");
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (run_date.trim().length === 0) {
      return warningAlert("กรุณาป้อนวันวิ่ง");
    }
    if (run_place.trim().length === 0) {
      return warningAlert("กรุณาป้อนสถานที่วิ่ง");
    }
    if (run_distance === "" || isNaN(Number(run_distance))) {
      return warningAlert("กรุณาป้อนระยะทางเป็นตัวเลข");
    }
    if (!runId) {
      return warningAlert("ไม่พบ ID ของข้อมูลที่ต้องการแก้ไข");
    }

    let current_run_image_url = existingImageUrl;

    if (runFile) {
      if (existingImageUrl && existingImageUrl.includes("myrun_bk")) {
        const oldFileName = existingImageUrl.split("/").pop();
        const { error: deleteError } = await supabase.storage
          .from("myrun_bk")
          .remove([oldFileName]);
        if (deleteError) {
          console.error("Error deleting old image:", deleteError.message);
        }
      }

      const newFileName = Date.now() + "-" + runFile.name;
      const { error: uploadError } = await supabase.storage
        .from("myrun_bk")
        .upload(newFileName, runFile, {
          cacheControl: "3600",
          upsert: false,
          contentType: runFile.type,
        });

      if (uploadError) {
        warningAlert("เกิดข้อผิดพลาดในการอัปโหลดรูป");
        console.error("Upload error:", uploadError);
        return;
      }

      const { data: urlData } = supabase.storage
        .from("myrun_bk")
        .getPublicUrl(newFileName);

      current_run_image_url = urlData.publicUrl;
    }

    const { error: updateError } = await supabase
      .from("myrun_tb")
      .update({
        run_date: run_date,
        run_place: run_place,
        run_distance: Number(run_distance),
        run_image_url: current_run_image_url,
      })
      .eq("id", runId);

    if (updateError) {
      console.error("Update error:", updateError);
      warningAlert("เกิดข้อผิดพลาดในการบันทึกแก้ไขข้อมูล");
      return;
    }

    successAlert("บันทึกแก้ไขข้อมูลการวิ่งเรียบร้อยแล้ว");
  };

  return (
    <div>
      <div className="w-5/12 mx-auto border-gray-300 p-6 shadow-md mt-20 rounded-lg">
        <h1 className="text-2xl font-bold text-center text-blue-700">
          MyRun APP (Supabase)
        </h1>

        <h1 className="text-2xl font-bold text-center text-blue-700">
          แก้ไขข้อมูลการวิ่ง
        </h1>
        <FaRunning className="block mx-auto w-20 h-20 mt-5 mb-5 text-green-600" />

        <form onSubmit={handleSubmit}>
          <div>
            <label>วันวิ่ง</label>
            <input
              value={run_date}
              onChange={(e) => setRun_date(e.target.value)}
              placeholder="mm/dd/yyyy"
              type="date"
              className="border border-gray-400 w-full p-2 mt-1 rounded"
            />
          </div>
          <div className="mt-3">
            <label>สถานที่วิ่ง</label>
            <input
              value={run_place}
              onChange={(e) => setRun_place(e.target.value)}
              placeholder="เช่น สวนลุมพินี, รอบเมือง,..."
              type="text"
              className="border border-gray-400 w-full p-2 mt-1 rounded"
            />
          </div>
          <div className="mt-3">
            <label>ระยะทาง (กิโลเมตร) ?</label>
            <input
              value={run_distance}
              onChange={(e) => setRun_distance(e.target.value)}
              placeholder="เช่น 5, 10.5, 42.195,..."
              type="number"
              step="any"
              className="border border-gray-400 w-full p-2 mt-1 rounded"
            />
          </div>
          <div className="mt-3">
            <label>รูปการวิ่ง ?</label>
            <input
              onChange={handleSelectImageAndPreview}
              type="file"
              className="hidden"
              id="imageSelect"
              accept="image/*"
            />
            <label
              htmlFor="imageSelect"
              className="py-2 px-4 bg-blue-500 hover:bg-blue-700 cursor-pointer
                              text-white rounded block w-full text-center"
            >
              เลือกรูป
            </label>
            <div className="mt-3">
              {runPreview && (
                <img src={runPreview} alt="รูปการวิ่ง" className="w-40" />
              )}
            </div>
          </div>
          <div className="mt-4">
            <button
              type="submit"
              className="w-full bg-blue-500 hover:bg-blue-700 cursor-pointer
                                p-2 text-white rounded"
            >
              บันทึกแก้ไขข้อมูลการวิ่ง
            </button>
          </div>
        </form>

        <div className="text-center mt-4">
          <Link to="/showAllMyRun" className="hover:text-blue-700 text-red-500">
            กลับไปหน้าแสดงข้อมูลการวิ่ง
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}
