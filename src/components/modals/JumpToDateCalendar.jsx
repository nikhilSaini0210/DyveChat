import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { ChevronsLeft, ChevronsRight, X } from "lucide-react";

const JumpToDateCalendar = ({
  jumpSpecificDate,
  setJumpSpecificDate,
  handleSlectedDate,
}) => {
  const modalVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 },
  };

  useEffect(() => {
    if (jumpSpecificDate) {
      document.body.classList.add("modal-open");
    } else {
      document.body.classList.remove("modal-open");
    }

    return () => {
      document.body.classList.remove("modal-open");
    };
  }, [jumpSpecificDate]);

  const elements = document.querySelectorAll(".remove-z-index");
  if (jumpSpecificDate) {
    elements.forEach((el) => el.classList.add("!z-0"));
  } else {
    elements.forEach((el) => el.classList.remove("!z-0"));
  }

  const [startDate, setStartDate] = useState(new Date());

  const handleChangeDate = (d) => {
    setStartDate(d);
    if (handleSlectedDate) {
      handleSlectedDate(d);
    }
  };

  return (
    <AnimatePresence>
      <div
        className={`fixed top-0 left-0 h-screen w-full z-700 flex items-center justify-center transition-opacity duration-300`}
      >
        {/* OVERLAY */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          exit={{ opacity: 0 }}
          onBlur={{ opacity: 0.5 }}
          transition={{ duration: 0.3 }}
          className={`absolute z-20 top-0 left-0 w-full bg-black opacity-60 h-full`}
          onClick={() => setJumpSpecificDate(false)}
        />

        {/* MODAL CONTAINER */}
        <motion.div
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.3 }}
          className={`m-6 overflow-hidden relative h-[400px] md:h-[490px] max-w-[380px] z-[52] py-5 bg-white w-full dark:bg-[#1A1D21] rounded-xl border`}
        >
          <div className="flex items-center justify-between mb-6 pl-5 pr-2">
            <h2 className="md:text-xl text-lg lg:text-[22px] text-dark-900 dark:text-[#d1d2d3] font-bold">
              Jump to a specific date
            </h2>
            <div
              className="w-fit p-1 duration-300 cursor-pointer rounded-md dark:hover:bg-[#333639]"
              onClick={() => setJumpSpecificDate(false)}
            >
              <X className="size-5 md:size-6" />
            </div>
          </div>
          <div className="flex justify-center relative">
            <DatePicker
              selected={startDate}
              onChange={(date) => handleChangeDate(date)}
              inline
              maxDate={new Date()}
              className=""
              calendarClassName="dark-calendar"
              dayClassName={(date) => {
                const isSelected =
                  date.toDateString() === startDate.toDateString();
                const isFuture = date > new Date();
                return isSelected
                  ? "selected-day"
                  : isFuture
                  ? "faded-day"
                  : "custom-day";
              }}
            />
            <div className="absolute left-1/2 -translate-x-1/2 max-md:max-w-[290px] max-w-[330px] -top-[3px] w-full flex justify-between">
              <ChevronsLeft className="stroke-1 text-[#35373B]" size={42} />
              <ChevronsRight className="stroke-1 text-[#35373B]" size={42} />
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default JumpToDateCalendar;
